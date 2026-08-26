import React from 'react';
import { LayoutDashboard, Bot, Database, MessageSquare, LogOut, Activity } from 'lucide-react';

export default function DashboardLayout({ 
  children, 
  currentPath, 
  navigate, 
  user, 
  onLogout,
  engineStatus,
  vectorStatus,
  graphStatus,
  setIsGraphOpen
}) {
  const navItems = [
    { name: 'Command Center', path: '/', icon: LayoutDashboard },
    { name: 'Agent Forge', path: '/forge', icon: Bot },
    { name: 'Knowledge Matrix', path: '/knowledge', icon: Database },
    { name: 'Unified Inbox', path: '/inbox', icon: MessageSquare },
  ];

  return (
    <div className="flex h-screen bg-white text-gray-900 font-sans overflow-hidden antialiased">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col justify-between hidden md:flex">
        <div>
          <div className="h-16 flex items-center px-6 border-b border-gray-100 gap-3">
            <img src="/logo.png" alt="NexusMind Logo" className="w-6 h-6 object-contain grayscale" />
            <span className="font-extrabold text-lg tracking-tight text-black">NexusMind</span>
          </div>

          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    isActive 
                      ? 'bg-black text-white shadow-md shadow-black/10' 
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>
        
        {/* User Footer */}
        <div className="p-4 border-t border-gray-100 space-y-3">
          <div className="px-4 py-2 bg-gray-50 rounded-xl border border-gray-100">
            <p className="text-xs font-bold text-gray-900 truncate">{user?.name || user?.email}</p>
            <p className="text-[10px] font-mono text-gray-400">Enterprise Tenant</p>
          </div>
          <button 
            onClick={onLogout} 
            className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-gray-500 hover:text-rose-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden bg-white">
        {/* Top Header */}
        <div className="h-16 border-b border-gray-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 z-20">
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">
              {navItems.find(i => i.path === currentPath)?.name || 'Dashboard'}
            </span>
          </div>

          {/* System Diagnostics Badges */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsGraphOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-black bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors border border-gray-200"
            >
              <Activity className="w-3.5 h-3.5" />
              Graph Visualizer
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-[11px] font-mono font-bold">
              <span className={`w-2 h-2 rounded-full ${engineStatus === 'online' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span>API: {engineStatus}</span>
              <span className="text-gray-300">|</span>
              <span>Vector: {vectorStatus}</span>
              <span className="text-gray-300">|</span>
              <span>Graph: {graphStatus}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Page Component */}
        <div className="flex-1 overflow-y-auto bg-gray-50/50">
          {children}
        </div>
      </div>
    </div>
  );
}