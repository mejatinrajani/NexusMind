import json
import time
import threading
from typing import Any, Dict, List, Optional, Tuple, Type
from pydantic import BaseModel
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from app.config import settings
from app.logger import setup_logger

try:
    from langchain_google_genai import ChatGoogleGenerativeAI
except ImportError:
    ChatGoogleGenerativeAI = None

logger = setup_logger("core.llm_router")


class LLMRouter:
    """
    Thread-safe 6-key, multi-provider LLM router with model cascading,
    round-robin Gemini ingestion load balancing, key-level auth blacklisting,
    and per-slot rate-limit cooldowns across GROQ_API_KEY (1-3) and GEMINI_API_KEY (1-3).
    """

    _instance: Optional["LLMRouter"] = None
    _init_lock = threading.Lock()

    def __new__(cls):
        with cls._init_lock:
            if cls._instance is None:
                cls._instance = super().__new__(cls)
                cls._instance._initialized = False
            return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self._cooldown_lock = threading.Lock()
        self._rr_lock = threading.Lock()
        self._extract_counter = 0
        # Maps (provider, key_label, model_name) -> cooldown_expiry_timestamp
        self._cooldowns: Dict[Tuple[str, str, str], float] = {}
        self._initialized = True

        has_any_gemini = any([settings.GEMINI_API_KEY, settings.GEMINI_API_KEY_2, settings.GEMINI_API_KEY_3])
        if has_any_gemini and ChatGoogleGenerativeAI is None:
            logger.warning(
                "Gemini API key found, but 'langchain-google-genai' is not installed. "
                "Run: pip install langchain-google-genai"
            )

        active_keys = self._get_distinct_key_labels()
        logger.info(f"LLMRouter initialized with {len(active_keys)} distinct API keys: {', '.join(active_keys)}")

    def _get_distinct_key_labels(self) -> List[str]:
        seen_values = set()
        labels = []
        gemini_ok = ChatGoogleGenerativeAI is not None
        pairs = [
            ("GROQ_API_KEY", settings.GROQ_API_KEY),
            ("GROQ_API_KEY_2", settings.GROQ_API_KEY_2),
            ("GROQ_API_KEY_3", settings.GROQ_API_KEY_3),
            ("GEMINI_API_KEY", settings.GEMINI_API_KEY if gemini_ok else None),
            ("GEMINI_API_KEY_2", settings.GEMINI_API_KEY_2 if gemini_ok else None),
            ("GEMINI_API_KEY_3", settings.GEMINI_API_KEY_3 if gemini_ok else None),
        ]
        for label, val in pairs:
            if val and val not in seen_values:
                seen_values.add(val)
                labels.append(label)
        return labels

    def _next_extract_offset(self) -> int:
        with self._rr_lock:
            idx = self._extract_counter
            self._extract_counter += 1
            return idx

    def _get_unique_gemini_keys(self) -> List[Tuple[str, str]]:
        if ChatGoogleGenerativeAI is None:
            return []
        keys: List[Tuple[str, str]] = []
        seen = set()
        for label, val in [
            ("GEMINI_API_KEY", settings.GEMINI_API_KEY),
            ("GEMINI_API_KEY_2", settings.GEMINI_API_KEY_2),
            ("GEMINI_API_KEY_3", settings.GEMINI_API_KEY_3),
        ]:
            if val and val not in seen:
                seen.add(val)
                keys.append((label, val))
        return keys

    def _build_candidates(self, workload: str) -> List[Tuple[str, str, str, str]]:
        """
        Returns a deduplicated, ordered list of (provider, key_label, api_key, model_name).
        """
        raw_candidates: List[Tuple[str, str, str, str]] = []
        gemini_enabled = ChatGoogleGenerativeAI is not None

        def add_gemini_key(key_label: str, api_key: Optional[str]):
            if gemini_enabled and api_key:
                for m in settings.GEMINI_MODELS:
                    raw_candidates.append(("gemini", key_label, api_key, m))

        def add_groq_key(key_label: str, api_key: Optional[str], models: List[str]):
            if api_key:
                for m in models:
                    raw_candidates.append(("groq", key_label, api_key, m))

        if workload == "extract":
            # Round-robin across all 3 Gemini keys per model tier (45 RPM on 3.5-flash-lite, 90 RPM across both)
            gemini_keys = self._get_unique_gemini_keys()
            if gemini_keys:
                offset = self._next_extract_offset() % len(gemini_keys)
                rotated_gemini = gemini_keys[offset:] + gemini_keys[:offset]
                for m in settings.GEMINI_MODELS:
                    for key_label, api_key in rotated_gemini:
                        raw_candidates.append(("gemini", key_label, api_key, m))

            add_groq_key("GROQ_API_KEY", settings.GROQ_API_KEY, settings.GROQ_FAST_MODELS)
            add_groq_key("GROQ_API_KEY_2", settings.GROQ_API_KEY_2, settings.GROQ_FAST_MODELS)
            add_groq_key("GROQ_API_KEY_3", settings.GROQ_API_KEY_3, settings.GROQ_FAST_MODELS)

        elif workload == "routing":
            # Chat agent steps: Groq 1 -> Groq 3 -> Gemini 3 -> Groq 2 -> Gemini 2 -> Gemini 1
            add_groq_key("GROQ_API_KEY", settings.GROQ_API_KEY, settings.GROQ_FAST_MODELS)
            add_groq_key("GROQ_API_KEY_3", settings.GROQ_API_KEY_3, settings.GROQ_FAST_MODELS)
            add_gemini_key("GEMINI_API_KEY_3", settings.GEMINI_API_KEY_3)
            add_groq_key("GROQ_API_KEY_2", settings.GROQ_API_KEY_2, settings.GROQ_FAST_MODELS)
            add_gemini_key("GEMINI_API_KEY_2", settings.GEMINI_API_KEY_2)
            add_gemini_key("GEMINI_API_KEY", settings.GEMINI_API_KEY)

        elif workload == "reasoning":
            # Final answer generation: Groq 2 -> Groq 3 -> Gemini 3 -> Gemini 2 -> Gemini 1 -> Groq 1
            add_groq_key("GROQ_API_KEY_2", settings.GROQ_API_KEY_2, settings.GROQ_REASONING_MODELS)
            add_groq_key("GROQ_API_KEY_3", settings.GROQ_API_KEY_3, settings.GROQ_REASONING_MODELS)
            add_gemini_key("GEMINI_API_KEY_3", settings.GEMINI_API_KEY_3)
            add_gemini_key("GEMINI_API_KEY_2", settings.GEMINI_API_KEY_2)
            add_gemini_key("GEMINI_API_KEY", settings.GEMINI_API_KEY)
            add_groq_key("GROQ_API_KEY", settings.GROQ_API_KEY, settings.GROQ_REASONING_MODELS)

        else:
            for label, val in self._get_unique_gemini_keys():
                add_gemini_key(label, val)
            add_groq_key("GROQ_API_KEY", settings.GROQ_API_KEY, settings.GROQ_FAST_MODELS)
            add_groq_key("GROQ_API_KEY_2", settings.GROQ_API_KEY_2, settings.GROQ_FAST_MODELS)
            add_groq_key("GROQ_API_KEY_3", settings.GROQ_API_KEY_3, settings.GROQ_FAST_MODELS)

        # Deduplicate by (provider, actual_api_key, model_name)
        deduped: List[Tuple[str, str, str, str]] = []
        seen = set()
        for item in raw_candidates:
            provider, _, api_key, model_name = item
            sig = (provider, api_key, model_name)
            if sig not in seen:
                seen.add(sig)
                deduped.append(item)
        return deduped

    def _is_on_cooldown(self, slot: Tuple[str, str, str]) -> bool:
        now = time.time()
        provider, key_label, _ = slot
        key_slot = (provider, key_label, "__ALL__")
        with self._cooldown_lock:
            for check in (key_slot, slot):
                expiry = self._cooldowns.get(check, 0.0)
                if expiry > now:
                    return True
                if check in self._cooldowns:
                    del self._cooldowns[check]
            return False

    def _mark_cooldown(self, slot: Tuple[str, str, str], error_msg: str):
        err = error_msg.lower()
        provider, key_label, model_name = slot

        # Dead/suspended/invalid key -> disable this entire key across ALL models for 1 hour
        if any(tok in err for tok in ["403", "permission_denied", "401", "api_key_invalid", "invalid api key", "suspended"]):
            key_slot = (provider, key_label, "__ALL__")
            with self._cooldown_lock:
                self._cooldowns[key_slot] = time.time() + 3600.0
            logger.error(f"Disabling entire key {key_label} ({provider}) for 1h due to auth/permission error: {error_msg[:200]}")
            return

        if any(tok in err for tok in ["404", "not found", "not supported", "decommissioned", "deprecated"]):
            duration = 600.0
        elif any(tok in err for tok in ["429", "rate_limit", "rate limit", "resource_exhausted", "quota", "tokens per minute", "too many requests"]):
            duration = 65.0
        else:
            duration = 15.0  # Temporary 503 high demand or transient error

        with self._cooldown_lock:
            self._cooldowns[slot] = time.time() + duration

        logger.warning(f"Cooling down {provider}:{model_name} ({key_label}) for {int(duration)}s due to: {error_msg[:180]}")

    def _instantiate_llm(self, provider: str, api_key: str, model_name: str, temperature: float):
        if provider == "gemini":
            return ChatGoogleGenerativeAI(
                model=model_name,
                google_api_key=api_key,
                max_retries=0,
            )
        return ChatGroq(
            model_name=model_name,
            groq_api_key=api_key,
            temperature=temperature,
            max_retries=0,
        )

    def _ordered_available(self, workload: str) -> List[Tuple[str, str, str, str]]:
        all_candidates = self._build_candidates(workload)
        ready = [c for c in all_candidates if not self._is_on_cooldown((c[0], c[1], c[3]))]
        if ready:
            return ready

        # Wait up to 15s for the earliest non-blacklisted slot to clear
        now = time.time()
        earliest = None
        with self._cooldown_lock:
            for c in all_candidates:
                provider, key_label, _, model_name = c
                if self._cooldowns.get((provider, key_label, "__ALL__"), 0.0) > now:
                    continue
                exp = self._cooldowns.get((provider, key_label, model_name), 0.0)
                if exp > now and (earliest is None or exp < earliest):
                    earliest = exp

        wait_sec = 10.0 if earliest is None else max(2.0, min(15.0, earliest - now + 0.5))
        logger.warning(f"All models for workload '{workload}' are on cooldown. Waiting {wait_sec:.1f}s before retry...")
        time.sleep(wait_sec)

        # Retry non-blacklisted candidates first
        non_dead = [
            c for c in all_candidates
            if self._cooldowns.get((c[0], c[1], "__ALL__"), 0.0) <= time.time()
        ]
        return non_dead or all_candidates

    def invoke_text(self, workload: str, prompt_text: str, temperature: float = 0.3) -> str:
        """Invokes a text generation call with automatic 6-key & model cascading."""
        last_error = None
        for provider, key_label, api_key, model_name in self._ordered_available(workload):
            slot = (provider, key_label, model_name)
            try:
                llm = self._instantiate_llm(provider, api_key, model_name, temperature)
                response = llm.invoke(prompt_text)
                content = response.content
                if isinstance(content, list):
                    content = "".join(
                        part.get("text", "") if isinstance(part, dict) else str(part)
                        for part in content
                    )
                content = (content or "").strip()
                if not content:
                    raise ValueError("Empty text response from model")
                return content
            except Exception as e:
                last_error = e
                self._mark_cooldown(slot, str(e))

        raise RuntimeError(f"All LLM candidates exhausted for workload '{workload}'. Last error: {last_error}")

    def invoke_structured(
        self,
        workload: str,
        prompt: ChatPromptTemplate,
        variables: Dict[str, Any],
        schema: Type[BaseModel],
        temperature: float = 0.0,
    ) -> BaseModel:
        """Invokes a Pydantic structured output chain with automatic 6-key & model cascading."""
        last_error = None
        for provider, key_label, api_key, model_name in self._ordered_available(workload):
            slot = (provider, key_label, model_name)
            try:
                llm = self._instantiate_llm(provider, api_key, model_name, temperature)
                structured_llm = llm.with_structured_output(schema)
                chain = prompt | structured_llm
                result = chain.invoke(variables)
                if result is None:
                    raise ValueError("Structured output returned None")
                return result
            except Exception as e:
                last_error = e
                self._mark_cooldown(slot, str(e))

        raise RuntimeError(f"All structured LLM candidates exhausted for '{workload}'. Last error: {last_error}")

    def invoke_json(
        self,
        workload: str,
        prompt: ChatPromptTemplate,
        variables: Dict[str, Any],
        temperature: float = 0.0,
    ) -> Dict[str, Any]:
        """Invokes a JSON extraction prompt with automatic 6-key & model cascading."""
        last_error = None
        for provider, key_label, api_key, model_name in self._ordered_available(workload):
            slot = (provider, key_label, model_name)
            try:
                llm = self._instantiate_llm(provider, api_key, model_name, temperature)
                runnable = llm.bind(response_format={"type": "json_object"}) if provider == "groq" else llm
                chain = prompt | runnable
                response = chain.invoke(variables)
                raw = response.content
                if isinstance(raw, list):
                    raw = "".join(
                        part.get("text", "") if isinstance(part, dict) else str(part)
                        for part in raw
                    )
                raw = (raw or "").strip()
                if not raw:
                    raise ValueError("Empty JSON content from LLM")

                if "```" in raw:
                    parts = raw.split("```")
                    for part in parts:
                        candidate = part.strip()
                        if candidate.startswith("json"):
                            candidate = candidate[4:].strip()
                        if candidate.startswith("{") and candidate.endswith("}"):
                            raw = candidate
                            break

                start = raw.find("{")
                if start == -1:
                    raise ValueError(f"No JSON object found in output: {raw[:120]}")

                parsed, _ = json.JSONDecoder().raw_decode(raw, start)
                return parsed
            except Exception as e:
                last_error = e
                self._mark_cooldown(slot, str(e))

        raise RuntimeError(f"All JSON LLM candidates exhausted for '{workload}'. Last error: {last_error}")


llm_router = LLMRouter()