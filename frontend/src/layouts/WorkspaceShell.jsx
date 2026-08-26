import React from 'react';

// Custom SVG Icons to replace lucide-react dependencies
const LogOutIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const ArrowLeftIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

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

const SettingsIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export default function WorkspaceShell({ 
  children, 
  navigate, 
  user, 
  onLogout,
  type,
  activeTab,
  setActiveTab,
  engineStatus,
  vectorStatus,
  graphStatus
}) {
  
  // 🚀 FIX: The 'web' theme is now a pristine, enterprise light mode to match your existing components.
  const theme = {
    web: {
      title: "Web Agents",
      icon: GlobeIcon,
      accent: "bg-black text-white",
      borderHover: "hover:border-gray-300 text-gray-500 hover:text-black",
      bg: "bg-white text-gray-900",
      sidebarBg: "bg-gray-50 border-r border-gray-200",
      headerBg: "bg-white/80 border-b border-gray-200",
      nav: [
        { id: 'playground', name: 'Playground Inbox', icon: ActivityIcon },
        { id: 'knowledge', name: 'Knowledge Matrix', icon: DatabaseIcon },
        { id: 'settings', name: 'Agent Settings', icon: SettingsIcon },
      ]
    },
    whatsapp: {
      title: "WhatsApp Telecom",
      icon: MessageSquareIcon,
      accent: "bg-emerald-500 text-white",
      borderHover: "hover:border-emerald-500/50 text-gray-400 hover:text-white",
      bg: "bg-[#020A06] text-white",
      sidebarBg: "bg-black/40 border-r border-white/10",
      headerBg: "bg-black/40 border-b border-white/10",
      nav: [
        { id: 'inbox', name: 'Live Inbox', icon: ActivityIcon },
        { id: 'webhooks', name: 'Meta Webhooks', icon: WorkflowIcon },
        { id: 'templates', name: 'Templates', icon: DatabaseIcon },
      ]
    },
    instagram: {
      title: "IG Automation",
      icon: InstagramIcon,
      accent: "bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-500 text-white",
      borderHover: "hover:border-pink-500/50 text-gray-400 hover:text-white",
      bg: "bg-[#0A0208] text-white",
      sidebarBg: "bg-black/40 border-r border-white/10",
      headerBg: "bg-black/40 border-b border-white/10",
      nav: [
        { id: 'analytics', name: 'DM Analytics', icon: ActivityIcon },
        { id: 'orchestration', name: 'n8n Orchestration', icon: WorkflowIcon },
        { id: 'credentials', name: 'API Credentials', icon: SettingsIcon },
      ]
    }
  }[type];

  const Icon = theme.icon;

  return (
    <div className={`flex h-screen font-sans overflow-hidden antialiased ${theme.bg}`}>
      
      {/* Dynamic Workspace Sidebar */}
      <div className={`w-72 flex flex-col justify-between z-30 relative ${theme.sidebarBg}`}>
        <div>
          {/* Back to Hub Button */}
          <button 
            onClick={() => navigate('/')}
            className={`w-full h-16 flex items-center gap-3 px-6 border-b transition-all ${
              type === 'web' ? 'border-gray-200 text-gray-500 hover:text-black hover:bg-gray-100' : 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Exit Workspace</span>
          </button>

          {/* Workspace Identity */}
          <div className="p-8">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-sm ${theme.accent}`}>
              <Icon className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black tracking-tight">{theme.title}</h2>
            <p className={`text-xs font-mono mt-2 ${type === 'web' ? 'text-gray-500' : 'text-gray-500'}`}>Isolated Environment</p>
          </div>

          {/* Dynamic Navigation */}
          <nav className="px-4 space-y-2">
            {theme.nav.map((item) => {
              const isActive = activeTab === item.id;
              
              // Dynamic styling for active vs inactive based on theme
              let activeStyle = '';
              if (isActive) {
                activeStyle = type === 'web' 
                  ? 'bg-white border-gray-200 text-black shadow-sm' 
                  : 'bg-white/10 border-white/20 text-white shadow-lg';
              } else {
                activeStyle = `border-transparent hover:bg-black/5 ${theme.borderHover}`;
              }

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all border ${activeStyle}`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>
        
        {/* User Footer */}
        <div className={`p-4 border-t space-y-3 ${type === 'web' ? 'border-gray-200' : 'border-white/10'}`}>
          <div className={`px-4 py-3 rounded-xl border ${type === 'web' ? 'bg-white border-gray-200' : 'bg-white/5 border-white/10'}`}>
            <p className="text-xs font-bold truncate">{user?.name || user?.email}</p>
            <p className="text-[10px] font-mono text-gray-500 mt-1">Tenant ID: {user?.$id?.substring(0,8)}</p>
          </div>
          <button 
            onClick={onLogout} 
            className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-gray-500 hover:text-rose-500 transition-colors"
          >
            <LogOutIcon className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Workspace Top Header */}
        <div className={`h-16 flex items-center justify-between px-8 z-20 backdrop-blur-md ${theme.headerBg}`}>
          <div className="flex items-center gap-3">
             <span className={`w-2 h-2 rounded-full ${engineStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
             <span className="text-xs font-mono font-bold text-gray-500">Connection Secured</span>
          </div>

          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-mono font-bold ${type === 'web' ? 'bg-gray-50 border-gray-200 text-gray-500' : 'bg-white/5 border-white/10 text-gray-400'}`}>
            <span className={vectorStatus === 'online' ? 'text-emerald-500' : 'text-rose-500'}>Vector: {vectorStatus}</span>
            <span className="opacity-50">|</span>
            <span className={graphStatus === 'online' ? 'text-emerald-500' : 'text-rose-500'}>Graph: {graphStatus}</span>
          </div>
        </div>

        {/* Dynamic Page Content injected here */}
        <div className={`flex-1 overflow-y-auto ${type === 'web' ? 'bg-white' : ''}`}>
          {children}
        </div>
      </div>
    </div>
  );
}