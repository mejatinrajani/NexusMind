import React, { useState, useEffect } from 'react';
import { account } from './lib/appwrite';

// Pages & Components
import LandingPage from './pages/LandingPage';
import AuthScreen from './components/AuthScreen';
import PublicBotView from './components/PublicBotView';
import NexusHub from './pages/NexusHub';
import WebWorkspace from './pages/WebWorkspace';
import WhatsAppWorkspace from './pages/WhatsAppWorkspace';
import InstagramWorkspace from './pages/InstagramWorkspace';

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    account.get()
      .then((res) => setUser(res))
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    const handlePopState = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  const handleLogout = async () => {
    await account.deleteSession('current');
    setUser(null);
    navigate('/welcome');
  };

  // 🚀 THE FIX: Intercept Public Bot Routes BEFORE Auth Gates or Fallbacks
  if (currentPath.startsWith('/bot/')) {
    const publicBotId = currentPath.split('/bot/')[1].split('/')[0].split('?')[0];
    const BACKEND_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '');
    return <PublicBotView chatbotId={publicBotId} BACKEND_URL={BACKEND_URL} />;
  }

  // --- CORE SYSTEM ROUTING ---

  if (authLoading) return <div className="h-screen bg-[#050505] flex items-center justify-center text-white font-mono">Initializing Nexus Core...</div>;

  if (currentPath === '/welcome') return <LandingPage navigate={navigate} />;

  if (!user) {
    if (currentPath === '/login') return <AuthScreen onAuthSuccess={(u) => { setUser(u); navigate('/'); }} />;
    return <LandingPage navigate={navigate} />;
  }

  // --- GRAND UI PORTALS ---

  if (currentPath === '/') {
    return <NexusHub navigate={navigate} user={user} engineStatus="online" vectorStatus="online" />;
  }

  if (currentPath === '/workspace/web') {
    return <WebWorkspace navigate={navigate} user={user} onLogout={handleLogout} />;
  }

  if (currentPath === '/workspace/whatsapp') {
    return <WhatsAppWorkspace navigate={navigate} user={user} onLogout={handleLogout} />;
  }

  if (currentPath === '/workspace/instagram') {
    return <InstagramWorkspace navigate={navigate} user={user} onLogout={handleLogout} />;
  }

  // Fallback if URL is totally unrecognized
  navigate('/');
  return null;
}