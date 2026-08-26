import { useState, useEffect } from 'react';
import { databases, CONFIG } from '../lib/appwrite';
import { ID, Query } from 'appwrite';

export function useChat(user, activeBotId, BACKEND_URL, showToast, setIsSyncing) {
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch Threads & Documents on Active Bot Switch
  useEffect(() => {
    if (!user || !activeBotId) return;

    const fetchBotContext = async () => {
      try {
        const threadRes = await databases.listDocuments(
          CONFIG.DATABASE_ID,
          CONFIG.COLLECTIONS.THREADS,
          [Query.equal('chatbot_id', activeBotId), Query.equal('user_id', user.$id)]
        );
        setThreads(threadRes.documents);
        
        if (threadRes.documents.length > 0) {
          setActiveThreadId(threadRes.documents[0].$id);
        } else {
          setActiveThreadId(null);
          setMessages([]);
        }

        const docRes = await databases.listDocuments(
          CONFIG.DATABASE_ID,
          CONFIG.COLLECTIONS.DOCUMENTS,
          [Query.equal('chatbot_id', activeBotId)]
        );
        setUploadedDocs(docRes.documents);
      } catch (err) {
        console.error("Context synchronization failure:", err);
      }
    };
    fetchBotContext();
  }, [activeBotId, user]);

  // Fetch Historical Chat Messages on Thread Switch
  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }

    const fetchMessages = async () => {
      try {
        const res = await databases.listDocuments(
          CONFIG.DATABASE_ID,
          CONFIG.COLLECTIONS.MESSAGES,
          [Query.equal('thread_id', activeThreadId), Query.orderAsc('$createdAt')]
        );

        const formatted = res.documents.map(m => ({
          $id: m.$id,
          role: m.role,
          content: m.content,
          reasoning: m.reasoning_path ? JSON.parse(m.reasoning_path) : null,
          datasource: m.datasource || 'vector',
          feedback: m.feedback || null 
        }));
        setMessages(formatted);
      } catch (err) {
        console.error("Failed to reconstruct historical thread:", err);
      }
    };
    fetchMessages();
  }, [activeThreadId]);

  const handleCreateNewThread = async () => {
    if (!activeBotId) return;
    try {
      const title = `Session Thread #${threads.length + 1}`;
      const newThread = await databases.createDocument(
        CONFIG.DATABASE_ID,
        CONFIG.COLLECTIONS.THREADS,
        ID.unique(),
        { chatbot_id: activeBotId, user_id: user.$id, title }
      );
      setThreads(prev => [newThread, ...prev]);
      setActiveThreadId(newThread.$id);
      setMessages([]);
    } catch (err) {
      console.error("Failed to clear execution context and branch thread:", err);
    }
  };

  const handleChat = async (e) => {
    if (e) e.preventDefault();
    if (!query.trim() || !activeBotId) return;

    let targetThreadId = activeThreadId;

    if (!targetThreadId) {
      try {
        const newThread = await databases.createDocument(
          CONFIG.DATABASE_ID,
          CONFIG.COLLECTIONS.THREADS,
          ID.unique(),
          { chatbot_id: activeBotId, user_id: user.$id, title: query.substring(0, 24) }
        );
        setThreads(prev => [newThread, ...prev]);
        targetThreadId = newThread.$id;
        setActiveThreadId(newThread.$id);
      } catch (err) {
        console.error("Thread fallback tracking failure:", err);
        return;
      }
    }

    const currentQuery = query;
    const userMsgObj = { $id: ID.unique(), role: 'user', content: currentQuery, reasoning: null };
    setMessages(prev => [...prev, userMsgObj]);
    setQuery('');
    setLoading(true);

    databases.createDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.MESSAGES, ID.unique(), {
      thread_id: targetThreadId,
      role: 'user',
      content: currentQuery
    });

    try {
      // Map history payload into clean role-content pairs for pronoun resolution
      const chatHistoryPayload = messages.map(m => ({ role: m.role, content: m.content }));

      const res = await fetch(`${BACKEND_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          chatbot_id: activeBotId, 
          thread_id: targetThreadId, 
          question: currentQuery,
          chat_history: chatHistoryPayload
        }),
      });
      
      const data = await res.json();

      if (res.ok) {
        const savedMsg = await databases.createDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.MESSAGES, ID.unique(), {
          thread_id: targetThreadId,
          role: 'assistant',
          content: data.answer,
          reasoning_path: data.reasoning_path ? JSON.stringify(data.reasoning_path) : null,
          datasource: data.datasource || 'vector'
        });

        const assistantMsgObj = { 
          $id: savedMsg.$id, 
          role: 'assistant', 
          content: data.answer, 
          reasoning: data.reasoning_path,
          datasource: data.datasource || 'vector',
          is_verified: data.is_verified || false,
          feedback: null
        };

        setMessages(prev => [...prev, assistantMsgObj]);
      } else {
        throw new Error(data.detail || 'Execution failed');
      }
    } catch (err) {
      console.error("Frontend Chat Error Caught:", err);
      setMessages(prev => [...prev, { 
        $id: ID.unique(), 
        role: 'assistant', 
        content: 'Connection timed out or network drop. Is the backend running?', 
        reasoning: [], 
        datasource: 'error' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (messageId, feedbackType) => {
    if (!messageId) return;
    try {
      await databases.updateDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.MESSAGES, messageId, { feedback: feedbackType });
      setMessages(prev => prev.map(m => m.$id === messageId || m.id === messageId ? { ...m, feedback: feedbackType } : m));
      if (showToast) showToast(feedbackType === 'like' ? 'Marked as helpful' : 'Marked as unhelpful');
    } catch (err) {
      console.error("Feedback failed:", err);
    }
  };

  const handleRenameThread = async (threadId, newTitle) => {
    try {
      await databases.updateDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.THREADS, threadId, { title: newTitle });
      setThreads(prev => prev.map(t => t.$id === threadId ? { ...t, title: newTitle } : t));
      if (showToast) showToast('Session renamed');
    } catch (err) {
      console.error("Rename thread failed:", err);
      if (showToast) showToast('Error renaming session');
    }
  };

  const handleDeleteThread = async (threadId) => {
    if (!window.confirm("Delete this chat session? This cannot be undone.")) return;
    try {
      await databases.deleteDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.THREADS, threadId);
      const remainingThreads = threads.filter(t => t.$id !== threadId);
      setThreads(remainingThreads);
      
      if (activeThreadId === threadId) {
        if (remainingThreads.length > 0) setActiveThreadId(remainingThreads[0].$id);
        else { setActiveThreadId(null); setMessages([]); }
      }
      if (showToast) showToast('Session deleted');
    } catch (err) {
      console.error("Delete thread failed:", err);
    }
  };

  const handleTogglePinThread = async (threadId, currentStatus) => {
    try {
      await databases.updateDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.THREADS, threadId, { pinned: !currentStatus });
      setThreads(prev => prev.map(t => t.$id === threadId ? { ...t, pinned: !currentStatus } : t));
    } catch (err) {
      console.error("Pinning failed:", err);
    }
  };

  return {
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
  };
}