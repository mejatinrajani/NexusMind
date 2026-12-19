import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ShieldCheck,
  Zap,
  Database,
  Search,
  GitMerge,
  ChevronRight,
  CheckCircle2,
  Menu,
  X,
  BrainCircuit,
  Lock,
  FileText,
  RefreshCw,
  Share2,
  Mic,
  Copy,
  ThumbsUp,
  Plus,
  Upload,
  Check,
  Activity,
} from 'lucide-react';

// ============================================================================
// DATA CONFIGURATION
// ============================================================================

const NAVIGATION = [
  { name: 'Features', href: '#features' },
  { name: 'Architecture', href: '#architecture' },
  { name: 'Performance', href: '#performance' },
  { name: 'Pricing', href: '#pricing' },
  { name: 'FAQ', href: '#faq' },
];

const STACK_ITEMS = [
  'ChromaDB Vectors',
  'Neo4j GraphRAG',
  'LangGraph Self-RAG',
  'FlashRank Cross-Encoder',
  '6-Key Gemini + Groq Router',
  'PyMuPDF + AWS Textract',
  'FastAPI Async Workers',
  'Appwrite Multi-Tenant Cloud',
];

const FEATURES = [
  {
    index: '01',
    title: 'Hybrid GraphRAG Engine',
    meta: 'Neo4j + ChromaDB',
    description:
      'Combines semantic vector search with live Neo4j relational traversal (up to 30 relations) so multi-hop and structural queries resolve deterministically, paired with a one-click Knowledge Graph view.',
    icon: GitMerge,
  },
  {
    index: '02',
    title: 'System 1 Guardrails & Self-RAG',
    meta: 'Hallucination Shield',
    description:
      'Low-latency System 1 models validate scope, relevance, and factual grounding in real time. Any unsupported claim triggers a constrained regeneration loop (up to 2 retries) before reaching the user.',
    icon: ShieldCheck,
  },
  {
    index: '03',
    title: 'Small-to-Big + FlashRank',
    meta: 'Cross-Encoder Rerank',
    description:
      'Matches granular 250-char child embeddings locally via all-MiniLM-L6-v2, cross-encodes the Top 15 with FlashRank, and feeds the Top 4 complete 1,200-char parent blocks to the generator.',
    icon: Search,
  },
  {
    index: '04',
    title: 'Local-First + Cloud OCR',
    meta: 'Zero S3 Overhead',
    description:
      'Digital PDFs parse locally via PyMuPDF in under a second at zero API cost. Only scanned pages (<50 chars) render in memory at 150 DPI for parallel AWS Textract OCR alongside DOCX, MD, TXT, CSV, and JSON.',
    icon: FileText,
  },
  {
    index: '05',
    title: '6-Key Cascading LLM Router',
    meta: '12 Failover Slots',
    description:
      'Workload-isolated routing across 3 Gemini and 3 Groq keys with max_retries=0 zero-delay failover and smart per-slot cooldowns (65s on 429, 15s on 503, 1h key blacklist on 401/403).',
    icon: RefreshCw,
  },
  {
    index: '06',
    title: 'One-Click Share & Embed',
    meta: 'Strict Tenant Isolation',
    description:
      'Toggle Public Access to generate a login-free /bot/{id} URL or copy a ready-to-paste <iframe> snippet—strictly isolated to your chatbot_id across all five backend subsystems.',
    icon: Share2,
  },
];

const ARCHITECTURE_STEPS = [
  {
    step: '01',
    title: 'Hybrid Ingestion & Dual Indexing',
    badge: 'FastAPI BackgroundTasks',
    description:
      'UniversalParser extracts digital text locally and OCRs scanned pages in parallel via AWS Textract. Small-to-Big chunking commits 1 batched ChromaDB upsert() while 4 parallel workers extract parent-level entities into 2 batched Neo4j UNWIND writes.',
  },
  {
    step: '02',
    title: 'MD5 LRU Cache & Supervisor Router',
    badge: 'System 1 Routing',
    description:
      'Repeat questions return instantly from a 100-item MD5 LRU cache. New queries are rewritten with chat history and routed dynamically across Vector, Graph, Live Web (DuckDuckGo), or Direct Answer scope refusal.',
  },
  {
    step: '03',
    title: 'Reranking & Context Compression',
    badge: 'FlashRank + Compressor',
    description:
      'Top 15 child chunks are locally cross-encoded and collapsed into Top 4 full parent blocks. An extractive compressor distills dense, query-relevant facts before persona-aware synthesis.',
  },
  {
    step: '04',
    title: 'Self-RAG Verification & Fallback',
    badge: 'Verified Output',
    description:
      'A dedicated verifier audits every claim against retrieved evidence (max 2 strict retries). If Neo4j is offline or empty, the engine automatically degrades to FlashRank ChromaDB with a non-fabrication lock.',
  },
];

const BENCHMARKS = [
  {
    metric: '26s',
    label: 'Standard Multi-File Batch',
    detail: 'Two 11-page PDFs (22 pages + 1 scanned AWS Textract OCR page)',
    points: ['44 ChromaDB vectors indexed', '72 unique entities extracted', '76 Neo4j relationships'],
  },
  {
    metric: '2 min',
    label: 'Heavy Academic Stress Test',
    detail: 'Dense 24-page MDPI systematic review with tables & 64 references',
    points: ['<1s local PyMuPDF parse', '579 vectors embedded in 6s', '701 entities & 563 relations'],
  },
  {
    metric: '8–10s',
    label: 'Live Multi-Hop + Failover',
    detail: 'Table & citation cross-check with live 429 cascade & Self-RAG check',
    points: ['Zero-delay 12-slot failover', 'Verified hallucination audit', 'Instant on MD5 LRU hits'],
  },
];

const PRICING = [
  {
    tier: 'Starter',
    price: '$0',
    description: 'For individuals and teams exploring isolated no-code GraphRAG agents.',
    features: [
      'Isolated No-Code Workspaces',
      'Local-First PDF, DOCX, MD & TXT Parsing',
      'Small-to-Big Vector Retrieval (ChromaDB)',
      'Interactive Knowledge Graph View',
      'Voice Input & Structured Table Chat',
    ],
    highlighted: false,
    cta: 'Start Free',
  },
  {
    tier: 'Enterprise Pro',
    price: '$29',
    description: 'Full hybrid GraphRAG, System 1 guardrails, and resilient deployment.',
    features: [
      'Unlimited Multi-Tenant Workspaces',
      'Hybrid GraphRAG (Neo4j + ChromaDB)',
      'Parallel AWS Textract Cloud OCR',
      'FlashRank Reranking & Self-RAG Verifier',
      '6-Key Cascading LLM Failover Router',
      'Public Share Links & <iframe> Embeds',
    ],
    highlighted: true,
    cta: 'Deploy Workspace',
  },
];

const FAQS = [
  {
    question: 'How does GraphRAG differ from standard Vector Search?',
    answer:
      'Vector search finds semantically similar snippets but misses cross-page structure. NexusMind pairs ChromaDB with a live Neo4j Knowledge Graph—extracting entities and typed relationships at the parent-block level—so multi-hop and table-to-reference questions resolve deterministically.',
  },
  {
    question: 'How do System 1 Guardrails and Self-RAG prevent hallucinations?',
    answer:
      'Low-latency System 1 models handle query routing, scope refusal, and relevance grading. Before any document-backed answer reaches the user, a dedicated verifier checks every claim against retrieved evidence and triggers up to 2 constrained regeneration retries if drift is detected.',
  },
  {
    question: 'What happens if Neo4j goes offline or an LLM key hits a 429 limit?',
    answer:
      'If Neo4j is unreachable or returns no entities, the engine falls back seamlessly to FlashRank-reranked ChromaDB search under a strict non-fabrication override. Our 6-key cascading LLMRouter (max_retries=0) shifts instantaneously across 12 Gemini and Groq slots with smart per-slot cooldowns.',
  },
  {
    question: 'Is workspace data isolated when publishing a public bot?',
    answer:
      'Yes. Every Appwrite workspace, SQLite system prompt, ChromaDB collection, and Neo4j subgraph is partitioned by a unique chatbot_id. Visitors using your /bot/{id} link or website <iframe> can only access that exact workspace.',
  },
];

// ============================================================================
// MINIMALIST MOTION PRIMITIVES (Subtle, Editorial, Zero-Clutter)
// ============================================================================

const MinimalStyles = () => (
  <style>{`
    html {
      scroll-behavior: smooth;
    }
    @keyframes nm-enter {
      from {
        opacity: 0;
        transform: translate3d(0, 14px, 0);
      }
      to {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
    }
    @keyframes nm-soft-fade {
      from {
        opacity: 0;
        transform: translate3d(0, 6px, 0);
      }
      to {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
    }
    @keyframes nm-marquee {
      0% { transform: translateX(0%); }
      100% { transform: translateX(-50%); }
    }
    @keyframes nm-progress {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }
    .nm-enter {
      opacity: 0;
      animation: nm-enter 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .nm-soft-fade {
      animation: nm-soft-fade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .nm-marquee {
      display: flex;
      width: max-content;
      animation: nm-marquee 42s linear infinite;
    }
    .nm-marquee:hover {
      animation-play-state: paused;
    }
    .nm-tab-progress {
      transform-origin: left;
      animation: nm-progress 7.5s linear forwards;
    }
  `}</style>
);

const Reveal = ({ children, delay = 0, className = '' }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
        transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
};

// ============================================================================
// CUSTOMIZED INTERACTIVE NEXUSMIND WORKSPACE PREVIEW (HERO RIGHT COLUMN)
// Faithfully modeled after your live localhost:5173/dashboard UI
// ============================================================================

const WorkspacePreviewWindow = () => {
  const [activeTab, setActiveTab] = useState('playground'); // 'playground' | 'settings' | 'graph'
  const [isPaused, setIsPaused] = useState(false);
  const [publicEnabled, setPublicEnabled] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [hoveredNode, setHoveredNode] = useState('n2');

  // Calm, minimal auto-cycling across the 3 real views (pauses on hover/interaction)
  useEffect(() => {
    if (isPaused) return;
    const order = ['playground', 'settings', 'graph'];
    const timer = setInterval(() => {
      setActiveTab((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 7500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleManualTab = (tab) => {
    setIsPaused(true);
    setActiveTab(tab);
  };

  const graphNodes = [
    { id: 'n1', x: 78, y: 78, label: 'Table 6', sub: 'Theme 3 · Subtheme 2', accent: false },
    { id: 'n2', x: 215, y: 58, label: 'Ref [25] Petersson', sub: 'AI Implementation Barriers', accent: true },
    { id: 'n3', x: 215, y: 162, label: 'Ref [28] Sun & Medaglia', sub: 'Stakeholder Framing Biases', accent: true },
    { id: 'n4', x: 350, y: 110, label: 'Healthcare AI Delivery', sub: 'MDPI Systematic Review', accent: false },
  ];

  const graphEdges = [
    { from: 'n1', to: 'n2', label: 'MISATTRIBUTED_TO' },
    { from: 'n1', to: 'n3', label: 'ACTUAL_SOURCE' },
    { from: 'n2', to: 'n4', label: 'ANALYZES' },
    { from: 'n3', to: 'n4', label: 'FRAMES_ADOPTION' },
  ];

  const getNode = (id) => graphNodes.find((n) => n.id === id);

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full"
    >
      {/* Main Application Window Frame */}
      <div className="relative rounded-2xl bg-white border border-zinc-200/90 shadow-[0_24px_60px_-24px_rgba(9,9,11,0.14)] overflow-hidden">
        {/* Subtle Cycle Indicator Hairline */}
        {!isPaused && (
          <div
            key={activeTab}
            className="nm-tab-progress absolute top-0 left-0 right-0 h-[2px] bg-zinc-900/70 z-30"
          />
        )}

        {/* Minimal Browser / App Header Bar */}
        <div className="h-11 px-3.5 border-b border-zinc-200/80 bg-zinc-50/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
            </div>
            <span className="h-3.5 w-px bg-zinc-200 mx-1 hidden sm:inline-block" />
            <span className="text-[11px] font-semibold text-zinc-800 truncate">
              Digital Technologies Impact on Healthcare Delivery
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Authentic Emerald "View Knowledge Graph" Pill from your app */}
            <button
              type="button"
              onClick={() => handleManualTab(activeTab === 'graph' ? 'playground' : 'graph')}
              className={`px-2.5 py-1 rounded-md text-[10.5px] font-semibold transition-all duration-200 border ${
                activeTab === 'graph'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200/90 hover:bg-emerald-100/80'
              }`}
            >
              View Knowledge Graph
            </button>

            {/* Authentic Segmented Mode Switcher */}
            <div className="hidden sm:flex items-center bg-zinc-200/60 p-0.5 rounded-lg border border-zinc-200/80">
              <button
                type="button"
                onClick={() => handleManualTab('playground')}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold transition-all ${
                  activeTab === 'playground'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Playground Engine
              </button>
              <button
                type="button"
                onClick={() => handleManualTab('settings')}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold transition-all ${
                  activeTab === 'settings'
                    ? 'bg-white text-zinc-950 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                Knowledge (1) & Prompts
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="flex sm:hidden items-center gap-1 px-3 py-2 border-b border-zinc-100 bg-white">
          {[
            { id: 'playground', label: 'Playground' },
            { id: 'settings', label: 'Knowledge & Prompts' },
            { id: 'graph', label: 'Knowledge Graph' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleManualTab(t.id)}
              className={`flex-1 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                activeTab === t.id ? 'bg-zinc-900 text-white' : 'text-zinc-500 bg-zinc-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Split App Body: Authentic Left Sidebar + Live Canvas */}
        <div className="grid grid-cols-1 sm:grid-cols-[152px_1fr] min-h-[410px] bg-white">
          {/* Authentic Minimal Sidebar */}
          <aside className="hidden sm:flex flex-col border-r border-zinc-200/80 bg-[#FAFAFA] p-3 justify-between">
            <div className="space-y-5">
              {/* Mini Brand Mark */}
              <div className="flex items-center gap-2 px-1 pt-0.5">
                <img src="/logo.png" alt="NexusMind" className="h-6 w-auto object-contain" />
              </div>

              {/* Workspaces */}
              <div>
                <div className="flex items-center justify-between px-1.5 mb-2">
                  <span className="text-[9.5px] font-bold tracking-wider uppercase text-zinc-400">
                    Workspaces
                  </span>
                  <div className="flex items-center gap-1.5 text-zinc-400">
                    <Search className="w-3 h-3" />
                    <Plus className="w-3 h-3" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white border border-zinc-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-[11px] font-semibold text-zinc-900 truncate">
                      Digital Technologies I...
                    </span>
                  </div>
                  {['watches', 'astika and nexus'].map((ws) => (
                    <div
                      key={ws}
                      className="flex items-center gap-2 px-2 py-1 rounded-lg text-zinc-500"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 shrink-0" />
                      <span className="text-[11px] font-medium truncate">{ws}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sessions */}
              <div>
                <div className="flex items-center justify-between px-1.5 mb-2">
                  <span className="text-[9.5px] font-bold tracking-wider uppercase text-zinc-400">
                    Sessions
                  </span>
                  <Plus className="w-3 h-3 text-zinc-400" />
                </div>
                <div className="px-2 py-1.5 rounded-lg bg-zinc-200/60 text-[11px] font-medium text-zinc-800 truncate">
                  what is this paper about
                </div>
              </div>
            </div>

            {/* Subsystem Health Micro-Indicator */}
            <div className="pt-3 border-t border-zinc-200/80 space-y-1.5 px-1">
              <div className="flex items-center justify-between text-[10px] text-zinc-500">
                <span>ChromaDB</span>
                <span className="text-emerald-600 font-semibold">● Synced</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-zinc-500">
                <span>Neo4j Graph</span>
                <span className="text-emerald-600 font-semibold">● 701 Nodes</span>
              </div>
            </div>
          </aside>

          {/* Right Dynamic View Canvas */}
          <div className="p-4 sm:p-5 flex flex-col justify-between bg-white relative overflow-hidden">
            {/* ---------------- VIEW 1: PLAYGROUND ENGINE (REAL DEMO) ---------------- */}
            {activeTab === 'playground' && (
              <div key="playground" className="nm-soft-fade flex flex-col justify-between h-full gap-4">
                <div className="space-y-4">
                  {/* User Bubble (Exact real multi-hop citation question) */}
                  <div className="flex justify-end">
                    <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-zinc-100 border border-zinc-200/70 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-zinc-800">
                      In Table 6 (Theme 3, Subtheme 2), the paper attributes quotes on US innovation
                      spirit to Sun and Medaglia [25]. Which study actually corresponds to [25] vs
                      [28] in the reference list?
                    </div>
                  </div>

                  {/* Subtle Agentic Verification Trace */}
                  <div className="flex items-center gap-2 pl-8 text-[10px] font-mono text-zinc-500">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold">
                      <Check className="w-2.5 h-2.5" /> Verified Self-RAG
                    </span>
                    <span className="text-zinc-400">·</span>
                    <span>FlashRank Top-4 + Graph Cross-Check</span>
                  </div>

                  {/* Assistant Answer (Exact real answer from your screenshot) */}
                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-full border border-zinc-200 bg-white flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black text-zinc-900">
                      N
                    </div>
                    <div className="space-y-2 text-[11.5px] leading-relaxed text-zinc-700 flex-1">
                      <p className="font-medium text-zinc-900">
                        The reference numbers are switched in the table citation.
                      </p>
                      <ul className="space-y-1.5 pl-3.5 list-disc marker:text-zinc-400">
                        <li>
                          <strong className="text-zinc-900">Reference [25]: Petersson et al.</strong>{' '}
                          — identified challenges to implementing AI systems in healthcare (external
                          conditions, change management capacity, transformation of practices).
                        </li>
                        <li>
                          <strong className="text-zinc-900">Reference [28]: Sun and Medaglia</strong>{' '}
                          — revealed stakeholder-group biases in framing AI adoption challenges
                          across seven dimensions.
                        </li>
                      </ul>
                      <div className="flex items-center gap-3 pt-1 text-zinc-400">
                        <Copy className="w-3.5 h-3.5 hover:text-zinc-700 cursor-pointer transition-colors" />
                        <ThumbsUp className="w-3.5 h-3.5 hover:text-emerald-600 cursor-pointer transition-colors" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Authentic Bottom Chat Input Bar */}
                <div className="pt-2">
                  <div className="flex items-center justify-between px-3.5 py-2 rounded-xl border border-zinc-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
                    <span className="text-[11.5px] text-zinc-400">Message your agent...</span>
                    <div className="flex items-center gap-2">
                      <Mic className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="w-6 h-6 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-500">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                  <p className="text-center text-[9.5px] text-zinc-400 mt-1.5">
                    Grounded in uploaded workspace documents · Isolated by chatbot_id
                  </p>
                </div>
              </div>
            )}

            {/* ---------------- VIEW 2: WORKSPACE SETTINGS & KNOWLEDGE ---------------- */}
            {activeTab === 'settings' && (
              <div key="settings" className="nm-soft-fade flex flex-col justify-between h-full gap-3.5">
                <div className="space-y-3.5">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-950">Workspace Settings</h4>
                    <p className="text-[11px] text-zinc-500">
                      Configure your agent&apos;s identity and semantic knowledge base.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9.5px] font-bold tracking-wider uppercase text-zinc-400">
                      Display Name
                    </span>
                    <div className="text-[12.5px] font-semibold text-zinc-900">
                      Digital Technologies Impact on Healthcare Delivery
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[9.5px] font-bold tracking-wider uppercase text-zinc-400">
                      System Instructions
                    </span>
                    <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 font-mono text-[10.5px] leading-relaxed text-zinc-700">
                      You are a helpful AI assistant which guides the users over a research paper of
                      Digital Technologies Impact on Healthcare Delivery. Your name is Luma.
                    </div>
                  </div>

                  {/* Interactive Public Access Toggle */}
                  <div className="rounded-xl border border-zinc-200 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11.5px] font-semibold text-zinc-900">Public Access</div>
                      <div className="text-[10.5px] text-zinc-500">
                        {publicEnabled
                          ? 'Live at /bot/ws_94a2f1 · Ready for <iframe> embed'
                          : 'Allow anyone to chat with this agent via a public link.'}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Toggle Public Access"
                      onClick={() => setPublicEnabled((v) => !v)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 ${
                        publicEnabled ? 'bg-emerald-600' : 'bg-zinc-200'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          publicEnabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {publicEnabled && (
                    <div className="nm-soft-fade flex items-center justify-between px-3 py-1.5 rounded-lg bg-emerald-50/80 border border-emerald-200/80 text-[10.5px]">
                      <span className="font-mono text-emerald-800 truncate">
                        nexusmind.app/bot/ws_94a2f1
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCopiedLink(true);
                          setTimeout(() => setCopiedLink(false), 1600);
                        }}
                        className="text-emerald-700 font-semibold hover:underline shrink-0 ml-2"
                      >
                        {copiedLink ? 'Copied' : 'Copy Embed'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Knowledge Context File Dropzone */}
                <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-white border border-zinc-200 flex items-center justify-center shrink-0">
                      <Upload className="w-3.5 h-3.5 text-zinc-600" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-zinc-800 truncate">
                        healthcare_systematic_review.pdf
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        24 pages · 579 vectors · 701 graph entities
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    Ready
                  </span>
                </div>
              </div>
            )}

            {/* ---------------- VIEW 3: INTERACTIVE KNOWLEDGE GRAPH ---------------- */}
            {activeTab === 'graph' && (
              <div key="graph" className="nm-soft-fade flex flex-col justify-between h-full gap-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-950">Live Neo4j Topology</h4>
                    <p className="text-[11px] text-zinc-500">
                      Hover entities to inspect extracted tenant-isolated relationships.
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                    701 Entities · 563 Edges
                  </span>
                </div>

                {/* Minimal SVG Knowledge Graph */}
                <div className="relative flex-1 rounded-xl border border-zinc-200/80 bg-[#FAFAFA] overflow-hidden flex items-center justify-center min-h-[240px]">
                  <svg viewBox="0 0 430 220" className="w-full h-full">
                    {/* Edges */}
                    {graphEdges.map((edge, idx) => {
                      const s = getNode(edge.from);
                      const t = getNode(edge.to);
                      const active = hoveredNode === edge.from || hoveredNode === edge.to;
                      const mx = (s.x + t.x) / 2;
                      const my = (s.y + t.y) / 2;
                      return (
                        <g key={idx}>
                          <line
                            x1={s.x}
                            y1={s.y}
                            x2={t.x}
                            y2={t.y}
                            stroke={active ? '#059669' : '#D4D4D8'}
                            strokeWidth={active ? 1.8 : 1.1}
                            strokeDasharray={edge.label === 'MISATTRIBUTED_TO' ? '4 3' : undefined}
                            style={{ transition: 'stroke 250ms ease, stroke-width 250ms ease' }}
                          />
                          <rect
                            x={mx - 40}
                            y={my - 8}
                            width="80"
                            height="15"
                            rx="4"
                            fill="#FAFAFA"
                          />
                          <text
                            x={mx}
                            y={my + 3}
                            textAnchor="middle"
                            fontSize="7.5"
                            fontFamily="monospace"
                            fill={active ? '#047857' : '#71717A'}
                            fontWeight="600"
                          >
                            {edge.label}
                          </text>
                        </g>
                      );
                    })}

                    {/* Nodes */}
                    {graphNodes.map((node) => {
                      const isSel = hoveredNode === node.id;
                      return (
                        <g
                          key={node.id}
                          onMouseEnter={() => setHoveredNode(node.id)}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={isSel ? 22 : 18}
                            fill={node.accent ? '#ECFDF5' : '#FFFFFF'}
                            stroke={isSel ? '#059669' : node.accent ? '#10B981' : '#A1A1AA'}
                            strokeWidth={isSel ? 2 : 1.3}
                            style={{ transition: 'all 250ms ease' }}
                          />
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={4}
                            fill={node.accent ? '#059669' : '#18181B'}
                          />
                          <text
                            x={node.x}
                            y={node.y + 32}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="700"
                            fill="#09090B"
                          >
                            {node.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Selected Entity Inspector Bar */}
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-50 border border-zinc-200/80 text-[11px]">
                  <span className="text-zinc-500">
                    Selected Node:{' '}
                    <strong className="text-zinc-950">{getNode(hoveredNode)?.label}</strong>
                  </span>
                  <span className="text-zinc-500 truncate ml-2">{getNode(hoveredNode)?.sub}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quiet Bottom View Indicator Pills (Clean, Minimalist Controls) */}
      <div className="mt-3.5 flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'playground', label: '01 Playground' },
            { id: 'settings', label: '02 Workspace Setup' },
            { id: 'graph', label: '03 Knowledge Graph' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleManualTab(item.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="hidden sm:inline text-[11px] text-zinc-400">
          Interactive preview · Click tabs to explore
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// PAGE SECTIONS
// ============================================================================

const Navbar = ({ navigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-zinc-200/80 py-3'
          : 'bg-white/60 backdrop-blur-sm border-b border-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex justify-between items-center">
        <a href="#" className="flex items-center">
          <img src="/favicon.png" alt="NexusMind" className="h-14 w-auto object-contain" />
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 text-[13.5px] font-medium text-zinc-500">
          {NAVIGATION.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="hover:text-zinc-950 transition-colors duration-200"
            >
              {item.name}
            </a>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="px-3.5 py-2 text-[13.5px] font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
          >
            Sign in
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 text-[13.5px] font-semibold text-white bg-zinc-950 hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-1.5 group"
          >
            Open Workspace
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          aria-label="Toggle Menu"
          className="md:hidden p-2 rounded-lg text-zinc-900 hover:bg-zinc-100"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 bg-white border-b border-zinc-200 ${
          mobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 border-b-0'
        }`}
      >
        <div className="px-6 py-4 flex flex-col gap-2">
          {NAVIGATION.map((item) => (
            <a
              key={item.name}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-sm font-medium text-zinc-600 hover:text-zinc-950"
            >
              {item.name}
            </a>
          ))}
          <div className="pt-3 mt-1 border-t border-zinc-100 flex flex-col gap-2">
            <button
              onClick={() => {
                navigate('/login');
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-lg"
            >
              Sign in
            </button>
            <button
              onClick={() => {
                navigate('/dashboard');
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 text-sm font-semibold text-white bg-zinc-950 rounded-lg"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

// TWO-COLUMN SPLIT HERO SECTION
const Hero = ({ navigate }) => (
  <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 bg-white overflow-hidden">
    {/* Ultra-subtle top hairline gradient wash */}
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-zinc-50/90 to-transparent" />

    <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        {/* LEFT SIDE: Clean Editorial Copy & Actions */}
        <div className="lg:col-span-5 space-y-7">
          <div className="nm-enter" style={{ animationDelay: '40ms' }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 border border-zinc-200/80 text-[11.5px] font-medium text-zinc-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              No-Code Multi-Tenant Automated Advanced RAG Platform
            </div>
          </div>

          <h1
            className="nm-enter text-4xl sm:text-5xl lg:text-[52px] font-semibold tracking-[-0.035em] text-zinc-950 leading-[1.06]"
            style={{ animationDelay: '120ms' }}
          >
            Documents in.
            <br />
            Verified intelligence out.
          </h1>

          <p
            className="nm-enter text-[15.5px] sm:text-base text-zinc-600 leading-relaxed max-w-md"
            style={{ animationDelay: '200ms' }}
          >
            Build strictly isolated AI workspaces over your PDFs, scanned images, and internal docs
            in minutes. Powered by Hybrid Neo4j GraphRAG, FlashRank reranking, and System 1
            hallucination guardrails.
          </p>

          <div
            className="nm-enter flex flex-wrap items-center gap-3 pt-1"
            style={{ animationDelay: '280ms' }}
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 text-sm font-semibold text-white bg-zinc-950 hover:bg-zinc-800 rounded-xl transition-all duration-200 flex items-center gap-2 group shadow-sm"
            >
              Launch Workspace
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
            <a
              href="#architecture"
              className="px-5 py-3 text-sm font-semibold text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-200 hover:border-zinc-300 rounded-xl transition-colors"
            >
              Read Architecture
            </a>
          </div>

          {/* Quiet Minimalist Proof Metrics */}
          <div
            className="nm-enter pt-6 border-t border-zinc-200/80 grid grid-cols-3 gap-4 max-w-md"
            style={{ animationDelay: '360ms' }}
          >
            <div>
              <div className="text-lg font-semibold tracking-tight text-zinc-950">26s</div>
              <div className="text-[11.5px] text-zinc-500 leading-snug mt-0.5">
                22-page batch + OCR
              </div>
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight text-zinc-950">12 Slots</div>
              <div className="text-[11.5px] text-zinc-500 leading-snug mt-0.5">
                Zero-delay LLM failover
              </div>
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight text-zinc-950">5 Layers</div>
              <div className="text-[11.5px] text-zinc-500 leading-snug mt-0.5">
                Strict tenant isolation
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Specialized Customized Interactive NexusMind Screen */}
        <div
          className="lg:col-span-7 nm-enter"
          style={{ animationDelay: '220ms' }}
        >
          <WorkspacePreviewWindow />
        </div>
      </div>
    </div>
  </section>
);

const TechStrip = () => (
  <div className="border-y border-zinc-200/80 bg-[#FAFAFA] py-6 overflow-hidden relative">
    <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#FAFAFA] to-transparent z-10" />
    <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#FAFAFA] to-transparent z-10" />
    <div className="nm-marquee gap-10 items-center">
      {[...STACK_ITEMS, ...STACK_ITEMS].map((item, idx) => (
        <div key={idx} className="flex items-center gap-3 text-[13px] font-medium text-zinc-500 whitespace-nowrap">
          <span className="w-1 h-1 rounded-full bg-zinc-300" />
          <span>{item}</span>
        </div>
      ))}
    </div>
  </div>
);

const FeatureGrid = () => (
  <section id="features" className="py-24 bg-white">
    <div className="max-w-7xl mx-auto px-6 md:px-10">
      <Reveal className="max-w-2xl mb-14">
        <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400 mb-3">
          Capabilities
        </p>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-zinc-950 mb-4">
          Engineered past the limits of flat vector RAG.
        </h2>
        <p className="text-base text-zinc-600 leading-relaxed">
          Every stage—from local-first OCR ingestion to graph traversal and System 1 verification—is
          purpose-built for verifiable production answers.
        </p>
      </Reveal>

      {/* Clean Hairline Grid (Linear / Bridgework aesthetic) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-zinc-200/80">
        {FEATURES.map((feature, idx) => (
          <Reveal
            key={feature.title}
            delay={idx * 55}
            className="border-r border-b border-zinc-200/80 p-8 bg-white hover:bg-[#FAFAFA] transition-colors duration-300 group"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="w-9 h-9 rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center group-hover:border-zinc-900 group-hover:bg-zinc-950 transition-colors duration-300">
                <feature.icon className="w-4 h-4 text-zinc-800 group-hover:text-white transition-colors duration-300" />
              </div>
              <span className="text-[11px] font-mono text-zinc-400">{feature.meta}</span>
            </div>
            <h3 className="text-[16px] font-semibold text-zinc-950 mb-2.5 tracking-tight">
              {feature.title}
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed">{feature.description}</p>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const ArchitectureOverview = () => {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section id="architecture" className="py-24 bg-[#FAFAFA] border-t border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <Reveal className="max-w-2xl mb-14">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400 mb-3">
            Architecture
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-zinc-950 mb-4">
            Autonomous multi-agent pipeline, strictly scoped per workspace.
          </h2>
          <p className="text-base text-zinc-600 leading-relaxed">
            Decoupled React + FastAPI orchestration isolating every tenant by{' '}
            <code className="text-[13px] font-mono bg-zinc-200/70 px-1.5 py-0.5 rounded text-zinc-900">
              chatbot_id
            </code>{' '}
            across Appwrite, SQLite, ChromaDB, Neo4j, and the 6-key LLM Router.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Minimalist Accordion Stepper */}
          <div className="lg:col-span-6 divide-y divide-zinc-200/80 border-y border-zinc-200/80">
            {ARCHITECTURE_STEPS.map((step, idx) => {
              const isOpen = activeStep === idx;
              return (
                <button
                  key={step.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className="w-full text-left py-5 px-2 transition-colors hover:bg-zinc-100/50"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span
                        className={`text-xs font-mono font-semibold ${
                          isOpen ? 'text-emerald-600' : 'text-zinc-400'
                        }`}
                      >
                        {step.step}
                      </span>
                      <span className="text-[16px] font-semibold text-zinc-950">{step.title}</span>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-500 hidden sm:inline">
                      {step.badge}
                    </span>
                  </div>
                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pl-9 text-sm text-zinc-600 leading-relaxed pr-2">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Crisp Execution Trace Card */}
          <Reveal delay={120} className="lg:col-span-6">
            <div className="rounded-2xl border border-zinc-800 bg-[#0B0F19] overflow-hidden shadow-xl">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                <span className="text-[11px] font-mono text-zinc-400">
                  langgraph_self_rag.trace
                </span>
                <span className="text-[10.5px] font-mono text-emerald-400">
                  ● is_verified: true
                </span>
              </div>
              <div className="p-5 sm:p-6 font-mono text-xs leading-6 space-y-1.5 text-zinc-300">
                <div className="text-white font-semibold">
                  &gt; POST /api/v1/chat [chatbot_id: ws_94a2f1]
                </div>
                <div className="text-zinc-500">[CACHE] MD5 LRU lookup -&gt; MISS</div>
                <div>[1] rewriter_node -&gt; standalone relational query</div>
                <div className="text-sky-300">
                  [2] router_node -&gt; GRAPH + VECTOR (System 1 Supervisor)
                </div>
                <div className="text-zinc-400">
                  [NEO4J] Traversed 14 relations · FlashRank Top-4 parents
                </div>
                <div>[3] compressor_node -&gt; extracted grounded facts</div>
                <div className="text-amber-300">
                  [4] router_failover -&gt; 429 on slot #2 -&gt; 0ms cascade to Gemini
                </div>
                <div>[5] hallucination_gate -&gt; System 1 audit passed (0 retries)</div>
                <div className="text-emerald-400 font-semibold pt-1">
                  &gt; Cached &amp; streamed to ChatWindow
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

const PerformanceSection = () => (
  <section id="performance" className="py-24 bg-white border-t border-zinc-200/80">
    <div className="max-w-7xl mx-auto px-6 md:px-10">
      <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
        <div className="max-w-xl">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400 mb-3">
            Measured Benchmarks
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-zinc-950">
            Tested end-to-end on real documents.
          </h2>
        </div>
        <p className="text-sm text-zinc-500 max-w-sm">
          Measured directly on local hardware using local CPU MiniLM embeddings, parent-level
          batched Neo4j writes, and live 429 failover.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BENCHMARKS.map((b, idx) => (
          <Reveal key={b.label} delay={idx * 70}>
            <div className="h-full rounded-2xl border border-zinc-200/90 bg-[#FAFAFA] p-7 flex flex-col justify-between hover:border-zinc-300 transition-colors">
              <div>
                <div className="text-4xl font-semibold tracking-tight text-zinc-950 mb-3">
                  {b.metric}
                </div>
                <h3 className="text-[15px] font-semibold text-zinc-950 mb-1.5">{b.label}</h3>
                <p className="text-xs text-zinc-500 leading-relaxed mb-6">{b.detail}</p>
              </div>
              <ul className="space-y-2 pt-4 border-t border-zinc-200/80">
                {b.points.map((pt) => (
                  <li key={pt} className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const PricingSection = ({ navigate }) => (
  <section id="pricing" className="py-24 bg-[#FAFAFA] border-t border-zinc-200/80">
    <div className="max-w-7xl mx-auto px-6 md:px-10">
      <Reveal className="text-center max-w-xl mx-auto mb-14">
        <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400 mb-3">Pricing</p>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-zinc-950 mb-3">
          Simple, predictable workspace plans.
        </h2>
        <p className="text-sm sm:text-base text-zinc-600">
          Start free and scale into full Hybrid GraphRAG and website embedding.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {PRICING.map((plan, idx) => (
          <Reveal key={plan.tier} delay={idx * 80} className="h-full">
            <div
              className={`h-full rounded-2xl p-8 flex flex-col border transition-colors ${
                plan.highlighted
                  ? 'bg-zinc-950 text-white border-zinc-950'
                  : 'bg-white text-zinc-950 border-zinc-200/90'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold">{plan.tier}</h3>
                {plan.highlighted && (
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    Production
                  </span>
                )}
              </div>

              <div className="mb-3 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
                <span className={`text-sm ${plan.highlighted ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  /mo
                </span>
              </div>

              <p
                className={`text-sm mb-7 leading-relaxed ${
                  plan.highlighted ? 'text-zinc-400' : 'text-zinc-600'
                }`}
              >
                {plan.description}
              </p>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        plan.highlighted ? 'text-emerald-400' : 'text-zinc-900'
                      }`}
                    />
                    <span className={plan.highlighted ? 'text-zinc-200' : 'text-zinc-700'}>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => navigate('/dashboard')}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors ${
                  plan.highlighted
                    ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                    : 'bg-zinc-950 text-white hover:bg-zinc-800'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const FAQSection = () => {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="faq" className="py-24 bg-white border-t border-zinc-200/80">
      <div className="max-w-3xl mx-auto px-6 md:px-10">
        <Reveal className="mb-12">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400 mb-3">FAQ</p>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-zinc-950">
            Technical questions, answered clearly.
          </h2>
        </Reveal>

        <div className="divide-y divide-zinc-200/80 border-y border-zinc-200/80">
          {FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={faq.question} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="w-full text-left flex justify-between items-center gap-4"
                >
                  <span className="text-[15px] font-semibold text-zinc-950">{faq.question}</span>
                  <ChevronRight
                    className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-90 text-zinc-950' : ''
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-sm text-zinc-600 leading-relaxed pr-6">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const FinalCTA = ({ navigate }) => (
  <section className="py-24 bg-[#FAFAFA] border-t border-zinc-200/80">
    <Reveal className="max-w-3xl mx-auto px-6 text-center">
      <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-zinc-950 mb-4">
        Stop searching. Start knowing.
      </h2>
      <p className="text-base text-zinc-600 mb-8">
        Deploy your first verified, tenant-isolated GraphRAG workspace in under two minutes.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={() => navigate('/dashboard')}
          className="px-7 py-3.5 text-sm font-semibold text-white bg-zinc-950 hover:bg-zinc-800 rounded-xl transition-colors inline-flex items-center gap-2 group"
        >
          Open Workspace Dashboard
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-3.5 text-sm font-semibold text-zinc-700 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-xl transition-colors"
        >
          Sign in
        </button>
      </div>
    </Reveal>
  </section>
);

const Footer = () => (
  <footer className="bg-white py-10 border-t border-zinc-200/80">
    <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col md:flex-row justify-between items-center gap-5">
      <img src="/logo.png" alt="NexusMind" className="h-7 w-auto object-contain" />
      <p className="text-xs text-zinc-500">
        © 2026 NexusMind Technologies · Intelligence Connected.
      </p>
      <div className="flex gap-6 text-xs font-medium text-zinc-500">
        <a href="#features" className="hover:text-zinc-950 transition-colors">
          Features
        </a>
        <a href="#architecture" className="hover:text-zinc-950 transition-colors">
          Architecture
        </a>
        <a href="#performance" className="hover:text-zinc-950 transition-colors">
          Benchmarks
        </a>
      </div>
    </div>
  </footer>
);

// ============================================================================
// MAIN EXPORT
// ============================================================================

export default function LandingPage({ navigate = (path) => (window.location.href = path) }) {
  return (
    <div className="min-h-screen bg-white text-zinc-950 font-sans selection:bg-zinc-950 selection:text-white antialiased">
      <MinimalStyles />
      <Navbar navigate={navigate} />
      <Hero navigate={navigate} />
      <TechStrip />
      <FeatureGrid />
      <ArchitectureOverview />
      <PerformanceSection />
      <PricingSection navigate={navigate} />
      <FAQSection />
      <FinalCTA navigate={navigate} />
      <Footer />
    </div>
  );
}