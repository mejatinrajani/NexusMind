import React, { useState, useEffect } from 'react';
import { ID, Query } from 'appwrite';
import ChatWindow from './ChatWindow';
import ChatInput from './ChatInput';
import { databases, CONFIG } from '../lib/appwrite';

export default function PublicBotView({ chatbotId, BACKEND_URL }) {
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [anonId, setAnonId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 
  const [engineStatus, setEngineStatus] = useState('checking...');
  const [vectorStatus, setVectorStatus] = useState('checking...');
  const [graphStatus, setGraphStatus] = useState('checking...');


  // 1. Initialize Anonymous User & Fetch Their History
  useEffect(() => {
    let currentAnonId = localStorage.getItem('nexus_anon_id');
    if (!currentAnonId) {
      currentAnonId = `anon_${ID.unique()}`;
      localStorage.setItem('nexus_anon_id', currentAnonId);
    }
    setAnonId(currentAnonId);

    const fetchHistory = async () => {
      try {
        const res = await databases.listDocuments(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.THREADS, [
          Query.equal('chatbot_id', chatbotId),
          Query.equal('user_id', currentAnonId),
          Query.orderDesc('$createdAt')
        ]);
        
        setThreads(res.documents);
        
        // Auto-load their most recent chat if they have one
        if (res.documents.length > 0) {
          setActiveThreadId(res.documents[0].$id);
        }
      } catch (err) {
        console.error("Failed to load history:", err);
      }
    };
    
    fetchHistory();
  }, [chatbotId]);

  // 2. Fetch Messages when a Thread is Clicked
  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }
    const fetchMessages = async () => {
      try {
        const res = await databases.listDocuments(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.MESSAGES, [
          Query.equal('thread_id', activeThreadId),
          Query.orderAsc('$createdAt')
        ]);
        setMessages(res.documents);
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    };
    fetchMessages();
  }, [activeThreadId]);

  // 🚀 NEW: Poll the backend for real-time database statuses
  useEffect(() => {
    const fetchHealthStatus = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/health`);
        if (res.ok) {
          const data = await res.json();
          setEngineStatus(data.engine);
          setVectorStatus(data.vector);
          setGraphStatus(data.graph);
        } else {
          throw new Error("Backend unreachable");
        }
      } catch (err) {
        setEngineStatus('offline');
        setVectorStatus('offline');
        setGraphStatus('offline');
      }
    };

    fetchHealthStatus(); // Check immediately on load
    const interval = setInterval(fetchHealthStatus, 3000000); // Re-check every 30 seconds
    
    return () => clearInterval(interval);
  }, [BACKEND_URL]);

  // 3. Handle Sending Messages
  const handlePublicChat = async (e) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    let currentThreadId = activeThreadId;
    const currentQuery = query;
    setQuery('');

    // If starting a new chat, create a thread first
    if (!currentThreadId) {
      const newThread = await databases.createDocument(
        CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.THREADS, ID.unique(),
        { chatbot_id: chatbotId, user_id: anonId, title: currentQuery.substring(0, 24) }
      );
      currentThreadId = newThread.$id;
      setActiveThreadId(currentThreadId);
      setThreads(prev => [newThread, ...prev]); // Add to sidebar instantly
    }

    // Optimistic UI Update
    setMessages(prev => [...prev, { $id: ID.unique(), role: 'user', content: currentQuery }]);
    setLoading(true);

    try {
      // Save User Message
      await databases.createDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.MESSAGES, ID.unique(), {
        thread_id: currentThreadId, role: 'user', content: currentQuery
      });

      // Hit Backend
      const res = await fetch(`${BACKEND_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatbot_id: chatbotId, thread_id: currentThreadId, question: currentQuery }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        // Save Assistant Message
        const savedMsg = await databases.createDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.MESSAGES, ID.unique(), {
          thread_id: currentThreadId, role: 'assistant', content: data.answer,
          reasoning_path: data.reasoning_path ? JSON.stringify(data.reasoning_path) : null
        });

        setMessages(prev => [...prev, { 
          $id: savedMsg.$id, role: 'assistant', content: data.answer, 
          datasource: data.datasource || 'vector', is_verified: data.is_verified || false 
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { $id: ID.unique(), role: 'assistant', content: "Network error." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden font-sans text-gray-900">
      
      {/* 🚀 History Sidebar (Hidden on mobile by default) */}
      <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:relative z-20 w-64 h-full bg-gray-50 border-r border-gray-200 transition-transform duration-300 ease-in-out flex flex-col`}>
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-[13px] font-bold">Nexus AI Agent</h2>
          {/* Mobile close button */}
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-500 hover:text-gray-900">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="p-3">
          <button 
            onClick={() => { setActiveThreadId(null); setIsSidebarOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2.5 bg-white border border-gray-200 text-[13px] font-semibold rounded-lg hover:border-gray-300 transition-colors shadow-sm"
          >
            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
            Start New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2 px-2">Recent Sessions</div>
          {threads.length === 0 ? (
            <p className="text-[12px] text-gray-400 px-2 mt-2">No past sessions found.</p>
          ) : (
            <div className="flex flex-col gap-1">
              {threads.map((thread) => (
                <button
                  key={thread.$id}
                  onClick={() => { setActiveThreadId(thread.$id); setIsSidebarOpen(false); }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-[13px] transition-colors truncate ${
                    activeThreadId === thread.$id 
                      ? 'bg-gray-200 font-medium text-gray-900' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {thread.title || 'New Conversation'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative w-full h-full">
        
        {/* Mobile Header to open sidebar */}
        <div className="md:hidden h-14 border-b border-gray-100 flex items-center justify-between px-4 bg-white z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
          <span className="font-bold text-[14px]">Nexus AI</span>
          <div className="w-6"></div> {/* Spacer for centering */}
        </div>

        {/* Overlay for mobile sidebar */}
        {isSidebarOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black/20 z-10"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}

        <ChatWindow 
          messages={messages} 
          loading={loading} 
          chatbotId={chatbotId} 
          engineStatus={engineStatus}
          vectorStatus={vectorStatus}
          graphStatus={graphStatus}
        />
        <ChatInput 
          query={query} 
          setQuery={setQuery} 
          handleChat={handlePublicChat} 
          loading={loading} 
        />
      </div>
    </div>
  );
}