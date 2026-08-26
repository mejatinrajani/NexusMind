import React, { useState, useEffect } from 'react';
import { databases, CONFIG } from '../lib/appwrite';

// Custom Hooks & Components
import { useChat } from '../hooks/useChat';
import { useEngineStatus } from '../hooks/useEngineStatus';
import UnifiedInbox from '../pages/UnifiedInbox';

// --- Custom Enterprise SVGs ---
const IconBot = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2a2 2 0 012 2c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2zm0 4c2.21 0 4 1.79 4 4v8c0 1.1-.9 2-2 2H10c-1.1 0-2-.9-2-2v-8c0-2.21 1.79-4 4-4zm-6 6H4v-2h2v2zm14 0h-2v-2h2v2z" /></svg>;
const IconLock = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0110 0v4" /></svg>;
const IconGlobe = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;

// ------------------------------------------------------------------
// 1. PUBLIC WRAPPER (Handles Guest Sessions & Full UI Injection)
// ------------------------------------------------------------------
function PublicWorkspaceContainer({ bot, BACKEND_URL }) {
  const [toast, setToast] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  // 🚀 Generate a persistent Guest ID so public users keep their own chat histories!
  const [guestUser] = useState(() => {
    let id = localStorage.getItem('nexus_guest_id');
    if (!id) {
      id = 'guest_' + Math.random().toString(36).substring(2, 15);
      localStorage.setItem('nexus_guest_id', id);
    }
    return { $id: id, name: 'Guest User' };
  });

  const { engineStatus, vectorStatus, graphStatus } = useEngineStatus(bot.$id, BACKEND_URL);

  const {
    threads,
    activeThreadId,
    setActiveThreadId,
    messages,
    query,
    setQuery,
    loading,
    handleCreateNewThread,
    handleChat,
    handleFeedback,
    handleRenameThread,
    handleDeleteThread,
    handleTogglePinThread
  } = useChat(guestUser, bot.$id, BACKEND_URL, showToast, setIsSyncing);

  return (
    <div className="flex flex-col h-screen bg-white font-sans antialiased overflow-hidden">
      
      {/* Crisp Public Header */}
      <div className="h-20 px-8 border-b border-gray-200 flex items-center justify-between bg-white z-20 shrink-0 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gray-900 text-white flex items-center justify-center shadow-sm">
            <IconGlobe className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900 leading-tight">{bot.name}</h1>
            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Secured Public Connection
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-[11px] font-mono font-bold text-gray-500">
            <span className={vectorStatus === 'online' ? 'text-emerald-500' : 'text-rose-500'}>VEC: {vectorStatus}</span>
            <span className="opacity-50">|</span>
            <span className={graphStatus === 'online' ? 'text-emerald-500' : 'text-rose-500'}>GRAPH: {graphStatus}</span>
          </div>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-widest border-l border-gray-200 pl-4">
            Powered by NexusMind
          </div>
        </div>
      </div>

      {/* Main UI Canvas -> Injects your exact UnifiedInbox */}
      <div className="flex-1 overflow-hidden relative bg-[#FAFAFA]">
        <UnifiedInbox 
          threads={threads}
          activeThreadId={activeThreadId}
          setActiveThreadId={setActiveThreadId}
          handleCreateNewThread={handleCreateNewThread}
          messages={messages}
          loading={loading}
          activeBotId={bot.$id}
          showToast={showToast}
          handleFeedback={handleFeedback}
          engineStatus={engineStatus}
          vectorStatus={vectorStatus}
          graphStatus={graphStatus}
          query={query}
          setQuery={setQuery}
          handleChat={handleChat}
          handleRenameThread={handleRenameThread}
          handleDeleteThread={handleDeleteThread}
          handleTogglePinThread={handleTogglePinThread}
        />
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white text-[12px] font-bold px-4 py-3 rounded-xl shadow-xl z-50">
          {toast}
        </div>
      )}
    </div>
  );
}


// ------------------------------------------------------------------
// 2. ENTRY COMPONENT (Validates Database & Permissions)
// ------------------------------------------------------------------
export default function PublicBotView({ chatbotId, BACKEND_URL }) {
  const [bot, setBot] = useState(null);
  const [loadingBot, setLoadingBot] = useState(true);
  const [errorState, setErrorState] = useState(null); 

  useEffect(() => {
    if (!chatbotId) {
      setErrorState('not_found');
      setLoadingBot(false);
      return;
    }

    const fetchBotConfig = async () => {
      try {
        const botDoc = await databases.getDocument(
          CONFIG.DATABASE_ID,
          CONFIG.COLLECTIONS.CHATBOTS,
          chatbotId
        );

        if (!botDoc.is_public) {
          setErrorState('private');
        } else {
          setBot(botDoc);
        }
      } catch (err) {
        console.error("Failed to load public bot:", err);
        setErrorState('not_found');
      } finally {
        setLoadingBot(false);
      }
    };

    fetchBotConfig();
  }, [chatbotId]);

  if (loadingBot) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white text-gray-500 font-mono text-xs">
        Establishing secure endpoint connection...
      </div>
    );
  }

  if (errorState === 'private') {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl p-8 shadow-xl text-center">
          <div className="w-12 h-12 bg-gray-100 border border-gray-200 rounded-xl flex items-center justify-center mx-auto mb-6 text-gray-900 shadow-sm">
            <IconLock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-gray-900 mb-2">Access Restricted</h2>
          <p className="text-sm text-gray-500 mb-8 leading-relaxed">
            This agent is currently set to private by the workspace administrator. Please go to <strong className="text-gray-900">Agent Settings</strong> in your dashboard and toggle public access on to activate this endpoint.
          </p>
          <a href="/" className="inline-flex items-center justify-center w-full px-5 py-3 bg-black text-white text-sm font-bold rounded-xl hover:bg-gray-800 transition-all shadow-md">
            Return to Command Center
          </a>
        </div>
      </div>
    );
  }

  if (errorState === 'not_found' || !bot) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-2xl p-8 shadow-xl text-center">
          <div className="w-12 h-12 bg-gray-100 border border-gray-200 rounded-xl flex items-center justify-center mx-auto mb-6 text-gray-900 shadow-sm">
            <IconBot className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-gray-900 mb-2">Endpoint Not Found</h2>
          <p className="text-sm text-gray-500 mb-8">The requested deployment URL is invalid or the agent has been deleted.</p>
          <a href="/" className="inline-flex items-center justify-center w-full px-5 py-3 bg-black text-white text-sm font-bold rounded-xl hover:bg-gray-800 shadow-md">
            Go to Home
          </a>
        </div>
      </div>
    );
  }

  // Load the full experience if valid
  return <PublicWorkspaceContainer bot={bot} BACKEND_URL={BACKEND_URL} />;
}