import React, { useRef, useEffect, useState } from 'react';

// --- Custom Crisp SVGs ---
const IconUser = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m8-10a4 4 0 100-8 4 4 0 000 8z" /></svg>;
const IconBot = ({ className }) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><line x1="9" y1="13" x2="9" y2="13"/><line x1="15" y1="13" x2="15" y2="13"/><path d="M10 17h4"/></svg>);
const IconDatabase = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.58 4 8 4s8-1.79 8-4M4 7c0-2.21 3.58-4 8-4s8 1.79 8 4" /></svg>;
const IconNetwork = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M18 6a2 2 0 11-4 0 2 2 0 014 0zM8 18a2 2 0 11-4 0 2 2 0 014 0zM18 18a2 2 0 11-4 0 2 2 0 014 0zM8 6L14 6M6 8L6 16M16 8L16 16M10 18L14 18" /></svg>;
const IconCopy = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
const IconCheck = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>;
const IconThumbsUp = ({ className, filled }) => <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3" /></svg>;
const IconThumbsDown = ({ className, filled }) => <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M10 15v4a3 3 0 003 3l4-9V2H5.72a2 2 0 00-2 1.7l-1.38 9a2 2 0 002 2.3zm7-13h3a2 2 0 012 2v7a2 2 0 01-2 2h-3" /></svg>;

export default function ChatWindow({ messages, loading, chatbotId, onFeedback }) {
  const bottomRef = useRef(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!chatbotId) return null;

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white">
        <div className="w-12 h-12 bg-gray-50 border border-gray-200 rounded-lg flex items-center justify-center mb-4 shadow-sm">
          <IconBot className="w-6 h-6 text-gray-900" />
        </div>
        <h3 className="text-sm font-bold text-gray-900">Workspace Initialized</h3>
        <p className="text-xs font-mono text-gray-500 mt-2">Send a message to begin the orchestration trace.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-white px-8 pt-8 scroll-smooth relative">
      <div className="max-w-4xl mx-auto space-y-8">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          
          return (
            <div key={msg.$id || index} className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
              
              {!isUser && (
                <div className="w-8 h-8 rounded-md bg-gray-900 text-white flex items-center justify-center shrink-0 shadow-sm mt-1">
                  <IconBot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] ${isUser ? 'order-1' : 'order-2'}`}>
                {/* Reasoning Trace Block */}
                {!isUser && msg.datasource && msg.datasource !== 'direct_answer' && msg.datasource !== 'error' && (
                  <div className="mb-2 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-gray-50 border border-gray-200 text-[9px] font-black text-gray-600 uppercase tracking-widest">
                      {msg.datasource === 'vector' ? <IconDatabase className="w-3 h-3" /> : <IconNetwork className="w-3 h-3" />}
                      {msg.datasource} Match
                    </span>
                    {msg.is_verified && (
                      <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                        <IconCheck className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                )}

                {/* Message Bubble */}
                <div className={`px-5 py-3.5 text-sm leading-relaxed ${
                  isUser 
                    ? 'bg-gray-100 text-gray-900 rounded-2xl rounded-tr-sm border border-gray-200' 
                    : 'bg-white text-gray-900 rounded-2xl rounded-tl-sm border border-gray-200 shadow-sm'
                }`}>
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>

                {/* AI Footer Actions */}
                {!isUser && msg.datasource !== 'error' && (
                  <div className="mt-2 flex items-center gap-1 pl-1">
                    <button 
                      onClick={() => handleCopy(msg.$id, msg.content)}
                      className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                    >
                      {copiedId === msg.$id ? <IconCheck className="w-3.5 h-3.5 text-emerald-600" /> : <IconCopy className="w-3.5 h-3.5" />}
                    </button>
                    <div className="w-px h-3 bg-gray-200 mx-1"></div>
                    <button 
                      onClick={() => onFeedback(msg.$id, 'like')}
                      className={`p-1.5 rounded-md transition-colors ${msg.feedback === 'like' ? 'text-emerald-600 bg-emerald-50' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'}`}
                    >
                      <IconThumbsUp className="w-3.5 h-3.5" filled={msg.feedback === 'like'} />
                    </button>
                    <button 
                      onClick={() => onFeedback(msg.$id, 'dislike')}
                      className={`p-1.5 rounded-md transition-colors ${msg.feedback === 'dislike' ? 'text-rose-600 bg-rose-50' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'}`}
                    >
                      <IconThumbsDown className="w-3.5 h-3.5" filled={msg.feedback === 'dislike'} />
                    </button>
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-md bg-gray-50 border border-gray-200 text-gray-500 flex items-center justify-center shrink-0 order-2 mt-1">
                  <IconUser className="w-4 h-4" />
                </div>
              )}

            </div>
          );
        })}

        {loading && (
          <div className="flex gap-4 justify-start">
            <div className="w-8 h-8 rounded-md bg-gray-900 text-white flex items-center justify-center shrink-0 shadow-sm mt-1">
              <IconBot className="w-4 h-4" />
            </div>
            <div className="max-w-[80%]">
              <div className="px-5 py-4 bg-white border border-gray-200 shadow-sm rounded-2xl rounded-tl-sm text-sm flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          </div>
        )}
        
        {/* 🚀 CRITICAL FIX: Massive invisible bottom spacer prevents the input box from covering the last message */}
        <div ref={bottomRef} className="h-40 shrink-0 w-full" />
      </div>
    </div>
  );
}