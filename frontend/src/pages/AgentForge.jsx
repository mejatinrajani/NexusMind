import React, { useState } from 'react';
import BotCreator from '../components/BotCreator';

// Custom SVG Icons to replace lucide-react dependencies
const GlobeIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <path d="M2 12h20" />
  </svg>
);

const MessageSquareIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const InstagramIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const CopyIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

const CheckIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default function AgentForge({ 
  bots, 
  currentBot, 
  setActiveBotId, 
  handleCreateChatbot,
  BACKEND_URL,
  uploadedDocs,
  setUploadedDocs,
  isSyncing,
  setIsSyncing
}) {
  const [activeChannelTab, setActiveChannelTab] = useState('web');
  const [copied, setCopied] = useState(false);

  // WhatsApp Credentials Form State
  const [waPhoneId, setWaPhoneId] = useState('');
  const [waToken, setWaToken] = useState('');

  // Instagram Credentials Form State
  const [igAccountId, setIgAccountId] = useState('');
  const [igToken, setIgToken] = useState('');

  const webhookUrl = `${BACKEND_URL}/webhooks/meta/${currentBot?.$id || 'bot-id'}`;

  const copyWebhook = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Bot Selector Bar */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold text-gray-400 uppercase">Target Agent:</span>
          <select 
            value={currentBot?.$id || ''} 
            onChange={(e) => setActiveBotId(e.target.value)}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold text-gray-900 focus:outline-none focus:border-black"
          >
            {bots.map(b => (
              <option key={b.$id} value={b.$id}>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Configuration Grid */}
      {currentBot && (
        <div className="space-y-8">
          {/* Persona & Knowledge Configuration Component */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <BotCreator 
              currentBot={currentBot} 
              BACKEND_URL={BACKEND_URL}
              uploadedDocs={uploadedDocs}
              setUploadedDocs={setUploadedDocs}
              isSyncing={isSyncing}
              setIsSyncing={setIsSyncing}
            />
          </div>

          {/* Omnichannel Deployment Hub */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-black text-black">Omnichannel Deployment Channels</h3>
              <p className="text-xs text-gray-500 mt-1">Deploy this agent directly to your web audiences or Meta platforms.</p>
            </div>

            {/* Channel Navigation Tabs */}
            <div className="flex border-b border-gray-200 gap-8">
              <button 
                onClick={() => setActiveChannelTab('web')}
                className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
                  activeChannelTab === 'web' ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-gray-700'
                }`}
              >
                <GlobeIcon className="w-4 h-4" /> Web Playground & Embed
              </button>

              <button 
                onClick={() => setActiveChannelTab('whatsapp')}
                className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
                  activeChannelTab === 'whatsapp' ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-gray-700'
                }`}
              >
                <MessageSquareIcon className="w-4 h-4" /> WhatsApp Business Agent
              </button>

              <button 
                onClick={() => setActiveChannelTab('instagram')}
                className={`pb-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
                  activeChannelTab === 'instagram' ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-gray-700'
                }`}
              >
                <InstagramIcon className="w-4 h-4" /> Instagram DM Agent
              </button>
            </div>

            {/* Channel Tab Content */}
            {activeChannelTab === 'web' && (
              <div className="space-y-4 pt-2">
                <p className="text-xs text-gray-600 font-medium">Public Web Link for immediate sharing:</p>
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs text-gray-800 flex justify-between items-center">
                  <span>{`${window.location.origin}/bot/${currentBot.$id}`}</span>
                  <a href={`/bot/${currentBot.$id}`} target="_blank" rel="noreferrer" className="font-bold text-black hover:underline">Open Link</a>
                </div>
              </div>
            )}

            {activeChannelTab === 'whatsapp' && (
              <div className="space-y-6 pt-2">
                <div className="space-y-4 max-w-xl">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-2">WhatsApp Phone Number ID</label>
                    <input 
                      type="text" 
                      value={waPhoneId} 
                      onChange={(e) => setWaPhoneId(e.target.value)} 
                      placeholder="e.g. 10928374659201" 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Meta Permanent Access Token</label>
                    <input 
                      type="password" 
                      value={waToken} 
                      onChange={(e) => setWaToken(e.target.value)} 
                      placeholder="EAA..." 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-gray-700 uppercase">Meta Webhook Target URL:</span>
                  <div className="flex items-center justify-between font-mono text-xs text-gray-800">
                    <span className="truncate">{webhookUrl}</span>
                    <button onClick={copyWebhook} className="p-2 hover:bg-gray-200 rounded-lg">
                      {copied ? <CheckIcon className="w-4 h-4 text-emerald-600" /> : <CopyIcon className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeChannelTab === 'instagram' && (
              <div className="space-y-6 pt-2">
                <div className="space-y-4 max-w-xl">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Instagram Professional Account ID</label>
                    <input 
                      type="text" 
                      value={igAccountId} 
                      onChange={(e) => setIgAccountId(e.target.value)} 
                      placeholder="e.g. 1784140000000" 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:border-black"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Meta Page Access Token</label>
                    <input 
                      type="password" 
                      value={igToken} 
                      onChange={(e) => setIgToken(e.target.value)} 
                      placeholder="EAA..." 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-gray-700 uppercase">Meta Webhook Target URL:</span>
                  <div className="flex items-center justify-between font-mono text-xs text-gray-800">
                    <span className="truncate">{webhookUrl}</span>
                    <button onClick={copyWebhook} className="p-2 hover:bg-gray-200 rounded-lg">
                      {copied ? <CheckIcon className="w-4 h-4 text-emerald-600" /> : <CopyIcon className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}