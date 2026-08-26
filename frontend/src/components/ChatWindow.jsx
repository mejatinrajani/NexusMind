import React, { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ChatWindow({ messages, loading, chatbotId, showToast, onFeedback, engineStatus = 'offline', graphStatus = 'offline', vectorStatus = 'offline' }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    if (showToast) showToast('Copied to clipboard');
  };

  // Helper component to render dynamic status badges for each message
  const renderRagBadges = (msg) => {
    if (msg.role !== 'assistant') return null;

    const datasource = msg.datasource || 'vector';
    const reasoning = msg.reasoning || [];
    const isCacheHit = reasoning.includes('semantic_cache_hit');

    return (
      <div className="flex flex-wrap items-center gap-2 mt-1 mb-2">
        {/* ⚡ Instant Cache Hit Badge */}
        {isCacheHit ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 shadow-sm animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            <svg className="w-3 h-3 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            ⚡ Instant Cache Hit
          </span>
        ) : (
          <>
            {/* 🌿 Graph RAG Badge */}
            {datasource === 'graph' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <svg className="w-3 h-3 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Graph RAG Active
              </span>
            )}

            {/* 🔮 Vector RAG Badge */}
            {datasource === 'vector' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                <svg className="w-3 h-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
                Vector RAG Active
              </span>
            )}

            {/* 🌐 Web Fallback Badge */}
            {datasource === 'web' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
                <svg className="w-3 h-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
                Vector RAG Active
              </span>
            )}

            {/* 🛡️ True Self-RAG Verified Badge */}
            {msg.is_verified && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/80 shadow-sm">
                <svg className="w-3 h-3 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Self-RAG Verified
              </span>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col scroll-smooth pb-40 bg-[#FAFAFA]">
      
      {/* Workspace Health Indicator Header */}
      <div className="max-w-3xl mx-auto w-full mb-6 p-3 bg-white/80 backdrop-blur-md border border-gray-200/80 rounded-2xl shadow-sm flex items-center justify-between px-5">

        {/* Engine Status */}
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${engineStatus === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
          <span className="text-[12px] font-bold text-gray-700 tracking-wider">
            {engineStatus === 'online' ? 'Engine Operational' : 'Engine Offline'}
          </span>
        </div>

        {/* Sub-system Statuses */}
        <div className="flex items-center gap-3">

          {/* Vector RAG Badge */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${vectorStatus === 'online' ? 'bg-indigo-50/50 border-indigo-100' : 'bg-gray-50 border-gray-200'}`}>
            <span className={`text-[11px] font-semibold ${vectorStatus === 'online' ? 'text-indigo-900' : 'text-gray-500'}`}>Vector RAG</span>
            <span className={`text-[10px] px-1 rounded font-mono ${vectorStatus === 'online' ? 'bg-indigo-200/60 text-indigo-800' : 'bg-gray-200 text-gray-600'}`}>
              {vectorStatus === 'online' ? 'ON' : 'OFF'}
            </span>
          </div>

          {/* Graph RAG Badge */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${graphStatus === 'online' ? 'bg-emerald-50/50 border-emerald-100' : 'bg-gray-50 border-gray-200'}`}>
            <span className={`text-[11px] font-semibold ${graphStatus === 'online' ? 'text-emerald-900' : 'text-gray-500'}`}>Graph RAG</span>
            <span className={`text-[10px] px-1 rounded font-mono ${graphStatus === 'online' ? 'bg-emerald-200/60 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
              {graphStatus === 'online' ? 'ON' : 'OFF'}
            </span>
          </div>

        </div>
      </div>

      {/* Empty State */}
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center gap-5 mt-12">
          <div className="w-16 h-16 bg-gradient-to-tr from-gray-900 to-gray-700 shadow-xl rounded-2xl flex items-center justify-center ring-4 ring-white">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Agentic Engine Ready</h3>
            <p className="text-[14px] text-gray-500 max-w-[320px] mt-1">
              Active workspace: <code className="bg-gray-200/60 text-gray-800 px-1.5 py-0.5 rounded text-xs font-mono">{chatbotId}</code>
            </p>
          </div>
        </div>
      )}

      {/* Messages Feed */}
      <div className="flex flex-col gap-6 w-full max-w-3xl mx-auto">
        {messages.map((msg, idx) => (
          <div key={idx} className="flex gap-4 w-full text-[15px] leading-relaxed group">
            <div className="flex-shrink-0 mt-0.5">
              {msg.role === 'user' ? (
                <div className="w-8 h-8 bg-gradient-to-tr from-gray-200 to-gray-100 border border-gray-300 rounded-full flex items-center justify-center text-gray-600 text-xs font-bold shadow-sm">
                  U
                </div>
              ) : (
                <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center shadow-md text-white">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-gray-900 font-semibold text-[13px] mb-0.5">
                {msg.role === 'user' ? 'You' : 'Nexus Agent'}
              </div>

              {/* Dynamic Badges */}
              {renderRagBadges(msg)}

              {/* ===== UPDATED MARKDOWN RENDERING SECTION ===== */}
              <div className="text-gray-800 text-[15px] leading-7 mt-1 w-full overflow-hidden">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    // Style Tables beautifully
                    table: ({ node, ...props }) => (
                      <div className="my-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
                        <table className="min-w-full divide-y divide-gray-200 text-sm text-left" {...props} />
                      </div>
                    ),
                    th: ({ node, ...props }) => (
                      <th className="bg-gray-50 px-4 py-3 font-semibold text-gray-700" {...props} />
                    ),
                    td: ({ node, ...props }) => (
                      <td className="px-4 py-3 border-t border-gray-100 text-gray-600" {...props} />
                    ),
                    // Style basic text elements
                    p: ({ node, ...props }) => <p className="mb-4 last:mb-0" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-4 space-y-1" {...props} />,
                    ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-4 space-y-1" {...props} />,
                    strong: ({ node, ...props }) => <strong className="font-semibold text-gray-900" {...props} />,
                    a: ({ node, ...props }) => <a className="text-blue-600 hover:underline" {...props} />,
                    // Style inline code and blocks
                    code: ({ node, inline, ...props }) => 
                      inline ? (
                        <code className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-[13px] font-mono" {...props} />
                      ) : (
                        <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto my-4 text-[13px] font-mono">
                          <code {...props} />
                        </pre>
                      )
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
              {/* ============================================== */}

              {/* Action Buttons */}
              {msg.role === 'assistant' && (
                <div className="mt-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleCopy(msg.content)} className="p-1.5 text-gray-400 hover:text-gray-900 rounded" title="Copy">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                  <button onClick={() => onFeedback && onFeedback(msg.$id || msg.id, msg.feedback === 'like' ? null : 'like')} className={`p-1.5 rounded ${msg.feedback === 'like' ? 'text-emerald-600 bg-emerald-50' : 'text-gray-400 hover:text-emerald-600'}`}>
                    <svg className="w-4 h-4" fill={msg.feedback === 'like' ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-4 w-full animate-pulse">
            <div className="w-8 h-8 bg-gray-200 rounded-lg" />
            <div className="flex-1 pt-2.5 flex items-center gap-1.5">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} className="h-4" />
      </div>
    </div>
  );
}