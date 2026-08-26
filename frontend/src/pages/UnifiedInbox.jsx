import React from 'react';
import ChatWindow from '../components/ChatWindow';
import ChatInput from '../components/ChatInput';

// --- Custom Enterprise SVGs ---
const IconPlus = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>;
const IconMessage = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>;
const IconEdit = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>;
const IconTrash = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const IconPinOutline = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="17" x2="12" y2="22" /><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.6V6a3 3 0 0 0-3-3h0a3 3 0 0 0-3 3v4.6a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" /></svg>); 
const IconPinFilled = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="17" x2="12" y2="22" /><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.6V6a3 3 0 0 0-3-3h0a3 3 0 0 0-3 3v4.6a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" /></svg>); 
const IconUnpin = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="17" x2="12" y2="22" /><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.6V6a3 3 0 0 0-3-3h0a3 3 0 0 0-3 3v4.6a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" /><line x1="2" y1="2" x2="22" y2="22" /></svg>);

export default function UnifiedInbox({ 
  threads, 
  activeThreadId, 
  setActiveThreadId, 
  handleCreateNewThread,
  messages, 
  loading, 
  activeBotId, 
  showToast, 
  handleFeedback, 
  engineStatus, 
  vectorStatus, 
  graphStatus,
  query, 
  setQuery, 
  handleChat,
  handleRenameThread,
  handleDeleteThread,
  handleTogglePinThread
}) {
  return (
    <div className="flex h-full w-full bg-white overflow-hidden">
      
      {/* Session Threads Sidebar */}
      <div className="w-80 border-r border-gray-200 bg-gray-50/50 flex flex-col shrink-0 z-10">
        <div className="h-16 px-6 border-b border-gray-200 flex items-center justify-between bg-white">
          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active Sessions</span>
          <button 
            onClick={handleCreateNewThread}
            className="p-1.5 text-gray-900 bg-white border border-gray-200 hover:border-gray-900 rounded-md transition-all shadow-sm flex items-center gap-1"
          >
            <IconPlus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
          {threads.length === 0 ? (
            <div className="p-4 text-center text-xs text-gray-400 font-mono">No active sessions.</div>
          ) : (
            [...threads].sort((a, b) => (b.pinned === a.pinned) ? 0 : b.pinned ? 1 : -1).map((thread) => (
              
              // 🚀 FIX: Flex-between completely prevents text from overlapping buttons
              <div 
                key={thread.$id} 
                className={`group flex items-center justify-between w-full px-3 py-2.5 rounded-lg transition-all border ${
                  activeThreadId === thread.$id 
                    ? 'bg-white border-gray-200 shadow-sm' 
                    : 'bg-transparent border-transparent hover:bg-gray-200/50'
                }`}
              >
                
                {/* Left Side: Clickable Session Title */}
                <button
                  onClick={() => setActiveThreadId(thread.$id)}
                  className="flex-1 flex items-center gap-3 min-w-0 text-left"
                >
                  <IconMessage className={`w-4 h-4 shrink-0 ${activeThreadId === thread.$id ? 'text-gray-900' : 'text-gray-400'}`} />
                  <span className={`truncate text-sm font-bold ${activeThreadId === thread.$id ? 'text-gray-900' : 'text-gray-600 group-hover:text-gray-900'}`}>
                    {thread.title}
                  </span>
                  {thread.pinned && <IconPinFilled className={`w-3.5 h-3.5 shrink-0 ${activeThreadId === thread.$id ? 'text-gray-900' : 'text-gray-400'}`} />}
                </button>

                {/* Right Side: Hover Action Buttons (Shrink-0 prevents crushing) */}
                <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                  <button 
                    onClick={() => handleTogglePinThread(thread.$id, thread.pinned)}
                    className="p-1.5 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all group/pin"
                  >
                    {thread.pinned 
                      ? <><IconUnpin className="w-3.5 h-3.5 hidden group-hover/pin:block" /><IconPinFilled className="w-3.5 h-3.5 block group-hover/pin:hidden text-gray-900" /></>
                      : <IconPinOutline className="w-3.5 h-3.5" />
                    }
                  </button>
                  <button 
                    onClick={() => {
                      const newTitle = prompt("Rename session:", thread.title);
                      if (newTitle && newTitle.trim()) handleRenameThread(thread.$id, newTitle.trim());
                    }}
                    className="p-1.5 rounded-md text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all"
                  >
                    <IconEdit className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteThread(thread.$id)}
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

      {/* Main Chat Canvas */}
      <div className="flex-1 flex flex-col h-full bg-white relative">
        <ChatWindow 
          messages={messages} 
          loading={loading} 
          chatbotId={activeBotId} 
          onFeedback={handleFeedback} 
        />
        <ChatInput 
          query={query} 
          setQuery={setQuery} 
          handleChat={handleChat} 
          loading={loading} 
        />
      </div>
    </div>
  );
}