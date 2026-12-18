import os
from pathlib import Path
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field, model_validator


class Settings(BaseSettings):
    """
    Core application settings with strict Pydantic type validation.
    Configured for a 6-key pool (3 Groq + 3 Gemini) using verified active models.
    """
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # --- Project Directory Paths ---
    BASE_DIR: Path = Field(default_factory=lambda: Path(__file__).resolve().parent.parent)
    DATA_DIR: Path = Field(default_factory=lambda: Path(__file__).resolve().parent / "database")
    CHROMA_PERSIST_DIR: Path = Field(default_factory=lambda: Path(__file__).resolve().parent / "database" / "chroma")

    # --- Security & Core API Keys (6-Key Pool) ---
    GROQ_API_KEY: str = Field(..., description="Primary Groq API key")
    GROQ_API_KEY_2: Optional[str] = Field(default=None, description="Secondary Groq API key")
    GROQ_API_KEY_3: Optional[str] = Field(default=None, description="Tertiary Groq API key")
    GEMINI_API_KEY: Optional[str] = Field(default=None, description="Primary Google Gemini API key")
    GEMINI_API_KEY_2: Optional[str] = Field(default=None, description="Secondary Google Gemini API key")
    GEMINI_API_KEY_3: Optional[str] = Field(default=None, description="Tertiary Google Gemini API key")
    HUGGINGFACEHUB_API_TOKEN: Optional[str] = Field(default=None, description="Optional Hugging Face token")

    # --- Local Embedding Model ---
    EMBEDDING_MODEL_NAME: str = Field(default="sentence-transformers/all-MiniLM-L6-v2")

    # --- Active Default Models (kept for backward compatibility) ---
    REASONING_LLM: str = Field(default="openai/gpt-oss-120b")
    ROUTING_LLM: str = Field(default="openai/gpt-oss-20b")

    # --- Verified Active Model Cascades (High-Quota Free Tier Only) ---
    GEMINI_MODELS: List[str] = Field(default_factory=lambda: [
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite",
    ])
    GROQ_REASONING_MODELS: List[str] = Field(default_factory=lambda: [
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
    ])
    GROQ_FAST_MODELS: List[str] = Field(default_factory=lambda: [
        "openai/gpt-oss-20b",
        "openai/gpt-oss-120b",
    ])

    # --- Local Database Endpoints ---
    NEO4J_URI: str = Field(default="bolt://localhost:7687")
    NEO4J_USER: str = Field(default="neo4j")
    NEO4J_PASSWORD: str = Field(default="password")

    @model_validator(mode="after")
    def fallback_secondary_keys(self) -> "Settings":
        if not self.GROQ_API_KEY_2:
            self.GROQ_API_KEY_2 = self.GROQ_API_KEY
        return self

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        os.makedirs(self.DATA_DIR, exist_ok=True)
        os.makedirs(self.CHROMA_PERSIST_DIR, exist_ok=True)


settings = Settings()