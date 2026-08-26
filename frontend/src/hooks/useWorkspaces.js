import { useState, useEffect } from 'react';
import { databases, CONFIG } from '../lib/appwrite';
import { ID, Query } from 'appwrite';

export function useWorkspaces(user, showToast) {
  const [bots, setBots] = useState([]);
  const [activeBotId, setActiveBotId] = useState(null);

  const currentBot = bots.find(b => b.$id === activeBotId) || null;

  useEffect(() => {
    if (!user) return;
    const fetchChatbots = async () => {
      try {
        const res = await databases.listDocuments(
          CONFIG.DATABASE_ID,
          CONFIG.COLLECTIONS.CHATBOTS,
          [Query.equal('user_id', user.$id), Query.orderDesc('$createdAt')]
        );
        setBots(res.documents);
        if (res.documents.length > 0 && !activeBotId) {
          setActiveBotId(res.documents[0].$id);
        }
      } catch (err) {
        console.error("Failed to fetch custom workspace agents:", err);
      }
    };
    fetchChatbots();
  }, [user]);

  const handleCreateChatbot = async (name, prompt) => {
    try {
      const newBot = await databases.createDocument(
        CONFIG.DATABASE_ID,
        CONFIG.COLLECTIONS.CHATBOTS,
        ID.unique(),
        { user_id: user.$id, name, system_prompt: prompt, status: 'ready' }
      );
      setBots(prev => [newBot, ...prev]);
      setActiveBotId(newBot.$id);
      if (showToast) showToast('New agent instance provisioned');
      return newBot;
    } catch (err) {
      console.error("Agent generation failed:", err);
      if (showToast) showToast('Error creating agent workspace');
    }
  };

  const handleRenameChatbot = async (botId, newName) => {
    try {
      await databases.updateDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.CHATBOTS, botId, { name: newName });
      setBots(prev => prev.map(b => b.$id === botId ? { ...b, name: newName } : b));
      if (showToast) showToast('Workspace renamed successfully');
    } catch (err) {
      console.error("Rename failed:", err);
      if (showToast) showToast('Error renaming workspace');
    }
  };

  const handleDeleteChatbot = async (botId) => {
    if (!window.confirm("Are you sure you want to delete this agent? This cannot be undone.")) return;
    try {
      await databases.deleteDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.CHATBOTS, botId);
      setBots(prev => prev.filter(b => b.$id !== botId));
      if (activeBotId === botId) {
        setActiveBotId(bots.length > 1 ? bots.find(b => b.$id !== botId).$id : null);
      }
      if (showToast) showToast('Workspace deleted');
    } catch (err) {
      console.error("Delete failed:", err);
      if (showToast) showToast('Error deleting workspace');
    }
  };

  const handleTogglePinBot = async (botId, currentStatus) => {
    try {
      await databases.updateDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.CHATBOTS, botId, { pinned: !currentStatus });
      setBots(prev => prev.map(b => b.$id === botId ? { ...b, pinned: !currentStatus } : b));
    } catch (err) {
      console.error("Pinning failed:", err);
    }
  };

  return {
    bots,
    activeBotId,
    setActiveBotId,
    currentBot,
    handleCreateChatbot,
    handleRenameChatbot,
    handleDeleteChatbot,
    handleTogglePinBot
  };
}