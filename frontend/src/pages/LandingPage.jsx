import React, { useState, useEffect } from 'react';
import MonochromeThreads from '../components/MonoChromeThreads';
import { 
  ArrowRight, ShieldCheck, Zap, Database, Search, 
  GitMerge, ChevronRight, Play, CheckCircle2, 
  Menu, X, BrainCircuit 
} from 'lucide-react';

// --- DATA CONFIGURATION ---

const NAVIGATION = [
  { name: 'Architecture', href: '#architecture' },
  { name: 'Features', href: '#features' },
  { name: 'Performance', href: '#performance' },
  { name: 'Pricing', href: '#pricing' },
];

const FEATURES = [
  {
    title: 'Hybrid GraphRAG Engine',
    description: 'Fuses standard vector similarity with Neo4j relational traversal, allowing the agent to understand complex entity hierarchies and multi-hop questions that break standard RAG.',
    icon: GitMerge,
  },
  {
    title: 'Self-RAG Hallucination Shield',
    description: 'An autonomous grading loop evaluates every generated answer strictly against the source context. If unverified facts are detected, the system regenerates instantly.',
    icon: ShieldCheck,
  },
  {
    title: 'FlashRank Cross-Encoder',
    description: 'Drops the noise. Retrieves 15 broad chunks and re-scores them simultaneously against the query, ensuring only the top 4 highly-calibrated facts enter the LLM context.',
    icon: Search,
  },
  {
    title: 'Extractive Context Compression',
    description: 'Eliminates the "Lost in the Middle" problem. An intermediary agent aggressively trims headers and filler, feeding the final generator a dense, bulleted list of raw facts.',
    icon: Database,
  },
  {
    title: 'Small-to-Big Retrieval',
    description: 'Achieve microscopic accuracy by embedding 250-character semantic child chunks, while passing the massive 1200-character parent context to the LLM for full comprehension.',
    icon: BrainCircuit,
  },
  {
    title: 'LRU Semantic Caching',
    description: 'Guarantees 0.1-second response times for frequently asked organizational queries, shielding your API quotas and providing a magical, instant user experience.',
    icon: Zap,
  },
];

const ARCHITECTURE_STEPS = [
  {
    step: '01',
    title: 'Cloud OCR & Ingestion',
    description: 'AWS Textract parses unstructured PDFs and images, extracting layout semantics. Documents are split via Recursive Character chunking into Parent/Child pairs.'
  },
  {
    step: '02',
    title: 'Supervisor Routing',
    description: 'A low-latency 8B LLM evaluates the query structure and deterministically routes it to the Neo4j Knowledge Graph, ChromaDB Vector Store, or live Web Fallback.'
  },
  {
    step: '03',
    title: 'Synthesis & Verification',
    description: 'Retrieved data is cross-encoded, compressed, and synthesized. The final output is graded for hallucinations before being securely streamed to the tenant dashboard.'
  }
];

const PRICING = [
  {
    tier: 'Starter',
    price: '$0',
    description: 'Perfect for small teams testing Agentic workflows.',
    features: [
      '1 Active Workspace',
      'Standard Vector RAG (ChromaDB)',
      '5 Document Uploads / Month',
      'Community Support'
    ],
    highlighted: false,
    cta: 'Start Free Trial'
  },
  {
    tier: 'Enterprise Pro',
    price: '$29',
    description: 'Full hybrid architecture for production environments.',
    features: [
      'Unlimited Workspaces',
      'Hybrid Agentic GraphRAG (Neo4j)',
      'FlashRank Cross-Encoder Reranking',
      'Self-RAG Hallucination Protection',
      'LRU Semantic Caching Enabled'
    ],
    highlighted: true,
    cta: 'Upgrade Workspace'
  }
];

const FAQS = [
  {
    question: "How does GraphRAG differ from standard Vector Search?",
    answer: "Standard vector databases match keywords and semantic closeness but fail at structural relationships. If you ask 'Who reports to the CTO?', a vector DB might pull a random organizational chart. GraphRAG traverses actual entity relationships in Neo4j, deterministically finding the CTO node and returning their direct reports."
  },
  {
    question: "What happens if the Knowledge Graph goes offline?",
    answer: "NexusMind features Graceful Degradation. If the Neo4j instance fails or returns an empty traversal, the Supervisor Router seamlessly redirects the query to the ChromaDB Vector fallback, applies Cross-Encoder reranking, and alerts the user of the state change."
  },
  {
    question: "Is my tenant data isolated?",
    answer: "Yes. Every vector embedding and Neo4j node is tagged with a unique `chatbot_id`. The inference pipeline strictly filters all database queries against your active workspace token, ensuring zero cross-tenant data leakage."
  }
];

// --- COMPONENTS ---

// Pass navigate as a prop to handle routing cleanly
const Navbar = ({ navigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md border-b border-gray-200 py-3 shadow-sm' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="NexusMind Logo" className="w-40 h-20 object-contain" />
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-500">
          {NAVIGATION.map((item) => (
            <a key={item.name} href={item.href} className="hover:text-black transition-colors">
              {item.name}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-4">
          <button onClick={() => navigate('/login')} className="text-sm font-semibold text-gray-600 hover:text-black transition-colors">
            Sign In
          </button>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-gray-900" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-gray-200 px-6 py-4 flex flex-col gap-4 shadow-2xl">
          {NAVIGATION.map((item) => (
            <a key={item.name} href={item.href} className="text-gray-600 font-semibold py-2 border-b border-gray-100" onClick={() => setMobileMenuOpen(false)}>
              {item.name}
            </a>
          ))}
          <div className="flex flex-col gap-3 pt-2">
            <button onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} className="text-center text-gray-600 font-semibold py-2">Sign In</button>
            <button onClick={() => { navigate('/'); setMobileMenuOpen(false); }} className="text-center px-5 py-3 text-sm font-bold text-white bg-black rounded-xl">Open App</button>
          </div>
        </div>
      )}
    </nav>
  );
};

const Hero = ({ navigate }) => {
  return (
    <div className="relative min-h-[90vh] bg-[#F6F6F6] flex items-center justify-center overflow-hidden">
      {/* 🚀 Fixed Background: Inverted canvas for dark lines on pure white */}
      <div className="absolute bg-[##F6F6F6] inset-0 z-0 opacity-30 pointer-events-none invert">
        {/* <MonochromeThreads
          color1="#FFFFFF"
          color2="#FFFFFF"
          color3="#FFFFFF"
          speed={0.15}
          threadCount={6}
          frequency={4}
          spread={0.2}
          taper={1}
          position={0.5}
          fanMode="center"
          glow={0}         
          falloff={0}      
          thickness={2}
          brightness={1}
          opacity={1}
          mirror
          shimmer={false}
          grain={false}    
          mouseInteraction
          mouseStrength={0.2}
        /> */}
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center mt-20">
        
        {/* 🚀 The big text heading has been replaced with your logo */}
        <div className="flex justify-center mb-0">
          <img 
            src="/logo.png" 
            alt="NexusMind Core Logo" 
            className="h-32 md:h-60 w-auto object-contain drop-shadow-sm" 
          />
        </div>
        
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
          NexusMind helps individuals and organizations turn scattered documents into a centralized source of intelligence. Create personalized AI assistants that answer questions, simplify complex information, and provide meaningful insights from your knowledge, all without requiring technical expertise.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="w-full sm:w-auto px-8 py-4 text-sm font-bold text-white bg-black hover:bg-gray-800 rounded-xl transition-all shadow-xl flex items-center justify-center gap-2 group">
            Launch Workspace
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <a href="#architecture" className="w-full sm:w-auto px-8 py-4 text-sm font-bold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm">
            <Play className="w-4 h-4" />
            View Architecture
          </a>
        </div>
      </div>
    </div>
  );
};
const ClientProof = () => (
  <div className="bg-[#F6F6F6] py-12">
    <div className="max-w-7xl mx-auto px-6 text-center">
      <p className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-8">Powering infrastructure for modern AI teams</p>
      <div className="flex flex-wrap justify-center items-center gap-12 opacity-60 grayscale">
        <div className="text-xl font-bold text-gray-900 flex items-center gap-2"><Database className="w-6 h-6"/> ChromaDB</div>
        <div className="text-xl font-bold text-gray-900 flex items-center gap-2"><GitMerge className="w-6 h-6"/> Neo4j Graph</div>
        <div className="text-xl font-bold text-gray-900 flex items-center gap-2"><BrainCircuit className="w-6 h-6"/> Llama Router</div>
        <div className="text-xl font-bold text-gray-900 flex items-center gap-2"><Search className="w-6 h-6"/> FlashRank</div>
      </div>
    </div>
  </div>
);

const FeatureGrid = () => (
  <section id="features" className="py-24 bg-[#F6F6F6]">
    <div className="max-w-7xl mx-auto px-6 md:px-12">
      <div className="text-center max-w-3xl mx-auto mb-20">
        <h2 className="text-3xl md:text-4xl font-black text-black mb-6">An Enterprise-Grade Pipeline.</h2>
        <p className="text-gray-600 font-medium text-lg">
          We didn't just build a wrapper. NexusMind implements the absolute cutting edge of agentic retrieval, compression, and verification architectures.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((feature, idx) => (
          <div key={idx} className="p-8 rounded-3xl bg-white border border-gray-200 hover:border-black/20 hover:shadow-xl transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center mb-6 group-hover:bg-black group-hover:scale-110 transition-all duration-300">
              <feature.icon className="w-6 h-6 text-black group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-lg font-bold text-black mb-3">{feature.title}</h3>
            <p className="text-sm text-gray-600 font-medium leading-relaxed">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const ArchitectureOverview = () => (
  <section id="architecture" className="py-24 bg-white">
    <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col lg:flex-row items-center gap-16">
      <div className="flex-1">
        <h2 className="text-3xl md:text-4xl font-black text-black mb-6">How the Agentic Engine Operates.</h2>
        <p className="text-gray-600 font-medium text-lg mb-12">
          From unstructured PDF ingestion via AWS Textract to final hallucination grading, our multi-agent workflow operates entirely autonomously.
        </p>
        
        <div className="space-y-8">
          {ARCHITECTURE_STEPS.map((step, idx) => (
            <div key={idx} className="flex gap-6">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-black border border-black flex items-center justify-center text-xs font-mono font-bold text-white shadow-md">
                  {step.step}
                </div>
                {idx !== ARCHITECTURE_STEPS.length - 1 && <div className="w-px h-full bg-gray-200 mt-4" />}
              </div>
              <div className="pb-8">
                <h4 className="text-xl font-bold text-black mb-2">{step.title}</h4>
                <p className="text-gray-600 font-medium text-sm leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 w-full">
        {/* Terminal Visual - Kept dark for contrast against the white page */}
        <div className="rounded-2xl border border-gray-800 bg-[#0B0F19] overflow-hidden shadow-2xl shadow-black/20">
          <div className="h-10 border-b border-white/10 flex items-center px-4 gap-2 bg-white/5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="ml-4 text-xs font-mono text-gray-400">nexus_pipeline.log</span>
          </div>
          <div className="p-6 font-mono text-xs md:text-sm text-gray-300 space-y-3">
            <div className="text-white font-bold">{">"} Executing LangGraph Workflow...</div>
            <div className="text-gray-500">[INFO] Optimizing raw user query...</div>
            <div className="text-gray-400">[INFO] Supervisor routed to: <span className="text-white font-bold">graph</span> | Reason: Relational inquiry detected</div>
            <div className="text-gray-500">[INFO] Neo4j traversal complete. Found 4 nodes.</div>
            <div className="text-gray-400">[INFO] Cross-Encoder Reranking... <span className="text-white">Done</span></div>
            <div className="text-gray-500">[INFO] Extractive Context Compressor executed.</div>
            <div className="text-gray-400">[WARN] Hallucination Check Triggered.</div>
            <div className="text-gray-400">[INFO] Grade: <span className="text-white font-bold">yes</span> | Reason: Completely supported by documents.</div>
            <div className="text-white font-bold">{">"} Payload streamed to UI. (Latency: 0.82s)</div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const PricingSection = ({ navigate }) => (
  <section id="pricing" className="py-24 bg-gray-50 border-y border-gray-200">
    <div className="max-w-7xl mx-auto px-6 md:px-12">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h2 className="text-3xl md:text-4xl font-black text-black mb-6">Scalable B2B Infrastructure.</h2>
        <p className="text-gray-600 font-medium">Deploy isolated AI workspaces for your entire organization. Pay only for the resources your agents consume.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {PRICING.map((plan, idx) => (
          <div key={idx} className={`rounded-3xl p-8 flex flex-col shadow-xl ${plan.highlighted ? 'bg-black border-none' : 'bg-white border border-gray-200'}`}>
            <h3 className={`text-xl font-bold ${plan.highlighted ? 'text-white' : 'text-black'} mb-2`}>{plan.tier}</h3>
            <div className="mb-6">
              <span className={`text-5xl font-black ${plan.highlighted ? 'text-white' : 'text-black'}`}>{plan.price}</span>
              <span className={plan.highlighted ? 'text-gray-400 font-bold' : 'text-gray-500 font-bold'}> /mo</span>
            </div>
            <p className={`text-sm font-medium mb-8 ${plan.highlighted ? 'text-gray-300' : 'text-gray-600'}`}>{plan.description}</p>
            
            <ul className="space-y-4 mb-10 flex-1">
              {plan.features.map((feature, fIdx) => (
                <li key={fIdx} className="flex items-start gap-3">
                  <CheckCircle2 className={`w-5 h-5 shrink-0 ${plan.highlighted ? 'text-white' : 'text-black'}`} />
                  <span className={`text-sm font-semibold ${plan.highlighted ? 'text-gray-200' : 'text-gray-700'}`}>{feature}</span>
                </li>
              ))}
            </ul>

            <button onClick={() => navigate('/')} className={`w-full py-4 rounded-xl font-bold text-sm text-center transition-all ${
              plan.highlighted 
                ? 'bg-white text-black hover:bg-gray-200' 
                : 'bg-black text-white hover:bg-gray-800 border border-transparent'
            }`}>
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const FAQSection = () => {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="py-24 bg-white border-b border-gray-200">
      <div className="max-w-3xl mx-auto px-6 md:px-12">
        <h2 className="text-3xl font-black text-black text-center mb-12">Technical FAQ</h2>
        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="bg-white border border-gray-200 rounded-2xl overflow-hidden transition-all shadow-sm">
              <button 
                onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                className="w-full px-6 py-5 text-left flex justify-between items-center focus:outline-none hover:bg-gray-50 transition-colors"
              >
                <span className="font-bold text-gray-900">{faq.question}</span>
                <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${openIdx === idx ? 'rotate-90' : ''}`} />
              </button>
              {openIdx === idx && (
                <div className="px-6 pb-5 text-sm font-medium text-gray-600 leading-relaxed bg-gray-50/50 pt-2 border-t border-gray-100">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="bg-white py-12 border-t border-gray-200">
    <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
      <div className="flex items-center gap-2">
        <img src="/logo.png" alt="NexusMind Logo" className="w-5 h-5 object-contain grayscale" />
        <span className="text-black font-extrabold tracking-tight">NexusMind</span>
      </div>
      <p className="text-gray-500 font-medium text-sm">© 2026 NexusMind Technologies. All rights reserved.</p>
      <div className="flex gap-6 text-sm font-semibold text-gray-500">
        <a href="#" className="hover:text-black transition-colors">Documentation</a>
        <a href="#" className="hover:text-black transition-colors">Privacy Policy</a>
        <a href="#" className="hover:text-black transition-colors">Terms of Service</a>
      </div>
    </div>
  </footer>
);

export default function LandingPage({ navigate = (path) => window.location.href = path }) {
  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-black selection:text-white">
      <Navbar navigate={navigate} />
      <Hero navigate={navigate} />
      <ClientProof />
      <FeatureGrid />
      <ArchitectureOverview />
      <PricingSection navigate={navigate} />
      <FAQSection />
      
      {/* Final CTA */}
      <section className="py-24 bg-gray-50 relative overflow-hidden border-t border-gray-200">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gray-200 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-6 text-center z-10">
          <h2 className="text-4xl md:text-5xl font-black text-black mb-6">Stop searching. Start knowing.</h2>
          <p className="text-lg font-medium text-gray-600 mb-10">Deploy your first Hybrid GraphRAG agent in under 2 minutes.</p>
          <button onClick={() => navigate('/')} className="inline-flex px-8 py-4 text-base font-bold text-white bg-black hover:bg-gray-800 rounded-xl transition-all shadow-xl shadow-black/10">
            Open Workspace Dashboard
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}