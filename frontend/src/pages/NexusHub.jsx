import React from 'react';

// Custom SVG Icons to replace lucide-react dependencies
const GlobeIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <path d="M2 12h20" />
  </svg>
);

const MessageSquareIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const InstagramIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const ArrowRightIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const ActivityIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const DatabaseIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M3 5V19A9 3 0 0 0 21 19V5" />
    <path d="M3 12A9 3 0 0 0 21 12" />
  </svg>
);

const WorkflowIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="3" width="6" height="6" rx="1" />
    <path d="M6 9v6a2 2 0 0 0 2 2h8" />
    <rect x="15" y="15" width="6" height="6" rx="1" />
  </svg>
);

export default function NexusHub({ navigate, user, engineStatus, vectorStatus }) {
  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-white selection:text-black flex flex-col">
      
      {/* Grand Top Navigation */}
      <nav className="h-20 px-10 flex items-center justify-between border-b border-white/10 bg-[#050505]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <img src="/logo.png" alt="NexusMind" className="w-8 h-8 invert" />
          <span className="text-xl font-black tracking-tighter">NEXUSMIND</span>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-mono font-bold">
            <span className={`w-2 h-2 rounded-full ${engineStatus === 'online' ? 'bg-emerald-400' : 'bg-rose-500'}`} />
            <span>SYS: {engineStatus}</span>
            <span className="text-white/20">|</span>
            <span className={vectorStatus === 'online' ? 'text-emerald-400' : 'text-rose-400'}>VEC: {vectorStatus}</span>
          </div>
          <div className="text-sm font-bold text-gray-400">
            {user?.name || 'Administrator'}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="px-10 pt-20 pb-16 max-w-[1600px] mx-auto w-full">
        <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-6">
          Command <br/><span className="text-gray-500">Center.</span>
        </h1>
        <p className="text-xl text-gray-400 font-medium max-w-2xl">
          Select an orchestration environment. Each workspace provides isolated databases, strict channel routing, and dedicated automation pipelines.
        </p>
      </div>

      {/* The 3 Grand Portals */}
      <div className="px-10 pb-24 max-w-[1600px] mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        
        {/* Portal 1: Web Chatbots */}
        <div 
          onClick={() => navigate('/workspace/web')}
          className="group cursor-pointer flex flex-col bg-[#0A0A0A] border border-white/10 hover:border-white/30 rounded-3xl p-8 transition-all duration-500 hover:shadow-[0_0_60px_-15px_rgba(255,255,255,0.1)] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <GlobeIcon className="w-40 h-40" />
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white text-black flex items-center justify-center mb-10 z-10">
            <GlobeIcon className="w-7 h-7" />
          </div>
          <div className="z-10 flex-1">
            <h2 className="text-3xl font-black mb-3">Web Agents</h2>
            <p className="text-gray-400 font-medium leading-relaxed mb-8">
              Standard GraphRAG deployments. Build conversational interfaces, manage vector knowledge bases, and generate frontend embed scripts.
            </p>
          </div>
          <div className="z-10 flex items-center justify-between border-t border-white/10 pt-6 mt-auto">
            <div className="flex gap-4 text-xs font-mono text-gray-500">
              <span className="flex items-center gap-1"><DatabaseIcon className="w-3 h-3"/> Hybrid DB</span>
              <span className="flex items-center gap-1"><ActivityIcon className="w-3 h-3"/> Playground</span>
            </div>
            <ArrowRightIcon className="w-6 h-6 text-white group-hover:translate-x-2 transition-transform" />
          </div>
        </div>

        {/* Portal 2: WhatsApp Agents */}
        <div 
          onClick={() => navigate('/workspace/whatsapp')}
          className="group cursor-pointer flex flex-col bg-[#0A0A0A] border border-white/10 hover:border-emerald-500/30 rounded-3xl p-8 transition-all duration-500 hover:shadow-[0_0_60px_-15px_rgba(16,185,129,0.1)] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <MessageSquareIcon className="w-40 h-40 text-emerald-500" />
          </div>
          <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center mb-10 z-10">
            <MessageSquareIcon className="w-7 h-7 fill-current" />
          </div>
          <div className="z-10 flex-1">
            <h2 className="text-3xl font-black mb-3">WhatsApp</h2>
            <p className="text-gray-400 font-medium leading-relaxed mb-8">
              Telecom-optimized AI. Connect Meta Developer APIs, configure outbound message templates, and monitor continuous chat streams.
            </p>
          </div>
          <div className="z-10 flex items-center justify-between border-t border-white/10 pt-6 mt-auto">
            <div className="flex gap-4 text-xs font-mono text-gray-500">
              <span className="flex items-center gap-1"><WorkflowIcon className="w-3 h-3"/> Meta Webhooks</span>
            </div>
            <ArrowRightIcon className="w-6 h-6 text-white group-hover:translate-x-2 transition-transform" />
          </div>
        </div>

        {/* Portal 3: Instagram Agents */}
        <div 
          onClick={() => navigate('/workspace/instagram')}
          className="group cursor-pointer flex flex-col bg-[#0A0A0A] border border-white/10 hover:border-pink-500/30 rounded-3xl p-8 transition-all duration-500 hover:shadow-[0_0_60px_-15px_rgba(236,72,153,0.1)] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <InstagramIcon className="w-40 h-40 text-pink-500" />
          </div>
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-500 text-white flex items-center justify-center mb-10 z-10">
            <InstagramIcon className="w-7 h-7" />
          </div>
          <div className="z-10 flex-1">
            <h2 className="text-3xl font-black mb-3">Instagram</h2>
            <p className="text-gray-400 font-medium leading-relaxed mb-8">
              Social graph orchestration. Manage automated DM replies and connect external workflow engines to trigger scheduled content publishing.
            </p>
          </div>
          <div className="z-10 flex items-center justify-between border-t border-white/10 pt-6 mt-auto">
            <div className="flex gap-4 text-xs font-mono text-gray-500">
              <span className="flex items-center gap-1"><WorkflowIcon className="w-3 h-3"/> Orchestration</span>
            </div>
            <ArrowRightIcon className="w-6 h-6 text-white group-hover:translate-x-2 transition-transform" />
          </div>
        </div>

      </div>
    </div>
  );
}