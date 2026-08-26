import React, { useState, useEffect, useRef } from 'react';
import WorkspaceShell from '../layouts/WorkspaceShell';
import { databases, CONFIG } from '../lib/appwrite';

// Hooks
import { useWorkspaces } from '../hooks/useWorkspaces';
import { useChat } from '../hooks/useChat';
import { useEngineStatus } from '../hooks/useEngineStatus';

// Components
import BotCreator from '../components/BotCreator';
import KnowledgeMatrix from './KnowledgeMatrix';
import UnifiedInbox from './UnifiedInbox';
import GraphVisualizerModal from '../components/GraphVisualizerModal';

// --- Custom Enterprise SVGs ---
const IconGlobe = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/><path d="M2 12h20"/></svg>;
const IconPlus = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>;
const IconChevronDown = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6"/></svg>;
const IconBot = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2a2 2 0 012 2c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2zm0 4c2.21 0 4 1.79 4 4v8c0 1.1-.9 2-2 2H10c-1.1 0-2-.9-2-2v-8c0-2.21 1.79-4 4-4zm-6 6H4v-2h2v2zm14 0h-2v-2h2v2z"/></svg>;
const IconEdit = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>;
const IconTrash = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>;
const IconPinOutline = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2v6m0 8v6m-4-6h8m-1-4l1-4H8l1 4"/></svg>;
const IconPinFilled = ({ className }) => <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 2v6m0 8v6m-4-6h8m-1-4l1-4H8l1 4"/></svg>;
const IconUnpin = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M12 2v6m0 8v6m-4-6h8m-1-4l1-4H8l1 4" /></svg>;
const IconDatabase = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.58 4 8 4s8-1.79 8-4M4 7c0-2.21 3.58-4 8-4s8 1.79 8 4"/></svg>;
const IconCheck = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>;
const IconLock = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0110 0v4" /></svg>;

export default function WebWorkspace({ navigate, user, onLogout }) {
  const [activeTab, setActiveTab] = useState('settings');
  const [isGraphOpen, setIsGraphOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [isBotDropdownOpen, setIsBotDropdownOpen] = useState(false);
  
  // 🚀 Local Optimistic State for the Public Deployment Toggle
  const [isPublic, setIsPublic] = useState(false);
  
  const dropdownRef = useRef(null);
  const BACKEND_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '');

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const { 
    bots, 
    activeBotId, 
    setActiveBotId, 
    currentBot, 
    handleCreateChatbot,
    handleRenameChatbot,
    handleDeleteChatbot,
    handleTogglePinBot
  } = useWorkspaces(user, showToast);

  const { 
    engineStatus, 
    vectorStatus, 
    graphStatus, 
    isSyncing, 
    setIsSyncing 
  } = useEngineStatus(activeBotId, BACKEND_URL);

  const {
    threads,
    activeThreadId,
    setActiveThreadId,
    uploadedDocs,
    setUploadedDocs,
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
  } = useChat(user, activeBotId, BACKEND_URL, showToast, setIsSyncing);

  // Sync local toggle state with the active bot
  useEffect(() => {
    if (currentBot) {
      setIsPublic(currentBot.is_public || false);
    }
  }, [currentBot]);

  // Handle Deployment Toggle Logic
  const handleTogglePublicAccess = async () => {
    if (!currentBot) return;
    const newStatus = !isPublic;
    
    // Optimistic UI update for instant snappiness
    setIsPublic(newStatus); 
    
    try {
      await databases.updateDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.CHATBOTS, currentBot.$id, {
        is_public: newStatus
      });
      showToast(newStatus ? 'Agent is now public' : 'Agent is now private');
    } catch (err) {
      console.error("Failed to update access:", err);
      setIsPublic(!newStatus); // Revert on failure
      showToast('Error updating access settings');
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsBotDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <WorkspaceShell 
      type="web" 
      navigate={navigate} 
      user={user} 
      onLogout={onLogout}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      engineStatus={engineStatus}
      vectorStatus={vectorStatus}
      graphStatus={graphStatus}
    >
      <div className="h-full flex flex-col bg-white">
        
        {/* Crisp Enterprise Header */}
        <div className="h-24 px-8 border-b border-gray-200 flex items-center justify-between bg-white z-20">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 rounded-lg bg-gray-50 text-gray-900 flex items-center justify-center border border-gray-200 shadow-sm shrink-0">
              <IconGlobe className="w-6 h-6" />
            </div>
            
            <div className="relative" ref={dropdownRef}>
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Target Web Agent</h3>
              
              <button 
                onClick={() => setIsBotDropdownOpen(!isBotDropdownOpen)}
                className="flex items-center gap-2 text-2xl font-black text-gray-900 hover:text-gray-600 transition-colors focus:outline-none"
              >
                {currentBot ? currentBot.name : 'Deploy Environment'}
                <IconChevronDown className={`w-5 h-5 text-gray-300 transition-transform duration-200 ${isBotDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isBotDropdownOpen && (
                <div className="absolute top-full left-0 mt-4 w-[400px] bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden py-2 animate-[fadeIn_0.1s_ease-out]">
                  <div className="px-4 py-2 border-b border-gray-100 mb-2">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Available Deployments</span>
                  </div>
                  
                  <div className="max-h-72 overflow-y-auto px-2 space-y-1">
                    {bots.length === 0 ? (
                      <div className="p-4 text-center text-xs font-mono text-gray-400">No agents found.</div>
                    ) : (
                      [...bots].sort((a, b) => (b.pinned === a.pinned) ? 0 : b.pinned ? 1 : -1).map(b => (
                        <div key={b.$id} className="group flex items-center justify-between w-full px-3 py-2.5 rounded-lg transition-all hover:bg-gray-50">
                          <button
                            onClick={() => { setActiveBotId(b.$id); setIsBotDropdownOpen(false); }}
                            className="flex-1 flex items-center gap-3 min-w-0 text-left"
                          >
                            <IconBot className={`w-4 h-4 shrink-0 ${activeBotId === b.$id ? 'text-gray-900' : 'text-gray-400'}`} />
                            <span className={`truncate text-sm font-bold ${activeBotId === b.$id ? 'text-gray-900' : 'text-gray-600 group-hover:text-gray-900'}`}>
                              {b.name}
                            </span>
                            {b.pinned && <IconPinFilled className="w-3.5 h-3.5 shrink-0 text-gray-900" />}
                          </button>

                          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity ml-3">
                            <button 
                              onClick={() => handleTogglePinBot(b.$id, b.pinned)}
                              className="p-1.5 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-200 transition-all group/pin"
                            >
                              {b.pinned 
                                ? <><IconUnpin className="w-3.5 h-3.5 hidden group-hover/pin:block" /><IconPinFilled className="w-3.5 h-3.5 block group-hover/pin:hidden text-gray-900" /></>
                                : <IconPinOutline className="w-3.5 h-3.5" />
                              }
                            </button>
                            <button 
                              onClick={() => {
                                const newName = prompt("Rename agent:", b.name);
                                if (newName && newName.trim()) handleRenameChatbot(b.$id, newName.trim());
                              }}
                              className="p-1.5 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-200 transition-all"
                            >
                              <IconEdit className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteChatbot(b.$id)}
                              className="p-1.5 rounded-md text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                            >
                              <IconTrash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <button 
            onClick={() => { setActiveBotId(null); setActiveTab('settings'); }}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-gray-900 bg-white border border-gray-200 hover:border-gray-900 rounded-lg transition-all shadow-sm"
          >
            <IconPlus className="w-4 h-4" /> Deploy Agent
          </button>
        </div>

        {/* Dynamic Workspace Content */}
        <div className="flex-1 overflow-hidden relative bg-[#FAFAFA] z-10">
          
          {activeTab === 'playground' && (
            <div className="h-full w-full">
              {currentBot ? (
                <UnifiedInbox 
                  threads={threads}
                  activeThreadId={activeThreadId}
                  setActiveThreadId={setActiveThreadId}
                  handleCreateNewThread={handleCreateNewThread}
                  messages={messages}
                  loading={loading}
                  activeBotId={activeBotId}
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
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 bg-white">
                  <div className="w-16 h-16 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                    <IconBot className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-sm font-bold text-gray-900">No Agent Selected</p>
                  <p className="text-xs font-mono text-gray-400 mt-2">Deploy a new agent or select one from the top menu.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'knowledge' && (
            <div className="h-full overflow-y-auto">
              {currentBot ? (
                <KnowledgeMatrix 
                  uploadedDocs={uploadedDocs}
                  currentBot={currentBot}
                  setIsGraphOpen={setIsGraphOpen}
                />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 bg-white">
                  <div className="w-16 h-16 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                    <IconDatabase className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-sm font-bold text-gray-900">Knowledge Base Offline</p>
                  <p className="text-xs font-mono text-gray-400 mt-2">Select an agent to manage its contextual brain.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="h-full overflow-y-auto p-10 bg-white flex justify-center">
              
              {!currentBot ? (
                <div className="max-w-md w-full mt-10">
                  <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-xl">
                    <div className="w-12 h-12 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center mb-6 shadow-sm">
                      <IconGlobe className="w-6 h-6 text-gray-900" />
                    </div>
                    <h2 className="text-2xl font-black text-gray-900 mb-2">Provision Workspace</h2>
                    <p className="text-sm text-gray-500 mb-8 leading-relaxed">Establish a new isolated orchestration environment for vector retrieval and graph traversal.</p>
                    
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.target);
                      const name = formData.get('agentName');
                      if (name && name.trim()) {
                        handleCreateChatbot(name.trim(), "You are a helpful, intelligent organizational knowledge assistant.");
                      }
                    }}>
                      <div className="mb-6">
                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Agent Identity Name</label>
                        <input 
                          name="agentName" 
                          type="text" 
                          required 
                          placeholder="e.g. Operations AI Concierge" 
                          className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:border-gray-900 transition-colors" 
                        />
                      </div>
                      <button type="submit" className="w-full flex items-center justify-center gap-2 px-5 py-4 bg-black text-white text-sm font-bold rounded-xl hover:bg-gray-800 transition-all shadow-md">
                        <IconCheck className="w-4 h-4" /> Create Environment
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="max-w-4xl w-full">
                  <h2 className="text-3xl font-black text-gray-900 mb-2">Agent Configuration</h2>
                  <p className="text-sm text-gray-500 mb-8">Define the persona, update logic instructions, or provision a new deployment.</p>
                  
                  <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm relative">
                    <BotCreator 
                      currentBot={currentBot} 
                      BACKEND_URL={BACKEND_URL}
                      uploadedDocs={uploadedDocs}
                      setUploadedDocs={setUploadedDocs}
                      isSyncing={isSyncing}
                      setIsSyncing={setIsSyncing}
                      onCreateBot={handleCreateChatbot} 
                    />
                    
                    {/* 🚀 NEW: The Master Deployment Toggle Box */}
                    <div className="mt-8 pt-8 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 mb-1">Public Deployment Link</h3>
                          <p className="text-xs text-gray-500">Share this direct link or embed it into your website.</p>
                        </div>
                        
                        <button 
                          onClick={handleTogglePublicAccess}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isPublic ? 'bg-black' : 'bg-gray-200'}`}
                        >
                          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isPublic ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                      </div>

                      {isPublic ? (
                        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg font-mono text-xs text-gray-800 flex justify-between items-center animate-[fadeIn_0.2s_ease-out]">
                          <span>{`${window.location.origin}/bot/${currentBot.$id}`}</span>
                          <a href={`/bot/${currentBot.$id}`} target="_blank" rel="noreferrer" className="font-bold text-gray-900 bg-white border border-gray-200 hover:border-gray-900 px-4 py-2 rounded-md transition-colors shadow-sm">
                            Test Interface
                          </a>
                        </div>
                      ) : (
                        <div className="p-8 bg-gray-50/50 border border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-center animate-[fadeIn_0.2s_ease-out]">
                          <IconLock className="w-6 h-6 text-gray-400 mb-3" />
                          <p className="text-sm font-bold text-gray-900">Deployment is Offline</p>
                          <p className="text-xs text-gray-500 mt-1 max-w-sm">Toggle public access above to generate a secure share link and allow external users to interact with this agent.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {isSyncing && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/60 backdrop-blur-sm">
              <div className="w-10 h-10 border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin mb-4" />
              <h3 className="text-sm font-bold text-gray-900 tracking-widest uppercase">Synchronizing Matrix</h3>
              <p className="text-xs text-gray-500 mt-2 font-mono">Extracting layout semantics and relations.</p>
            </div>
          )}
        </div>
      </div>

      <GraphVisualizerModal 
        isOpen={isGraphOpen} 
        onClose={() => setIsGraphOpen(false)} 
        chatbotId={activeBotId} 
      />

      {toast && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white text-[12px] font-bold px-4 py-3 rounded-lg shadow-xl z-50">
          {toast}
        </div>
      )}
    </WorkspaceShell>
  );
}