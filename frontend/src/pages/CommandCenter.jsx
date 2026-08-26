import React from 'react';
import { Bot, Database, ShieldCheck, Zap, ArrowUpRight, MessageSquare, Globe } from 'lucide-react';

export default function CommandCenter({ bots, uploadedDocs, navigate }) {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase">Active Agents</span>
            <Bot className="w-5 h-5 text-black" />
          </div>
          <p className="text-4xl font-black text-black">{bots.length}</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase">Document Matrix</span>
            <Database className="w-5 h-5 text-black" />
          </div>
          <p className="text-4xl font-black text-black">{uploadedDocs.length}</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase">Hallucinations Blocked</span>
            <ShieldCheck className="w-5 h-5 text-black" />
          </div>
          <p className="text-4xl font-black text-black">100%</p>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-mono font-bold text-gray-400 uppercase">Query Speed</span>
            <Zap className="w-5 h-5 text-black" />
          </div>
          <p className="text-4xl font-black text-black">0.82s</p>
        </div>
      </div>

      {/* Deployments Matrix */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-base">Active Omnichannel Deployments</h3>
            <p className="text-xs text-gray-500 mt-0.5">Isolated agent instances and connected integration channels.</p>
          </div>
          <button 
            onClick={() => navigate('/forge')}
            className="px-4 py-2 text-xs font-bold text-white bg-black hover:bg-gray-800 rounded-xl transition-all shadow-md"
          >
            Deploy New Agent
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {bots.map((bot) => (
            <div key={bot.$id} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-black">
                  {bot.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">{bot.name}</h4>
                  <p className="text-xs font-mono text-gray-400">ID: {bot.$id}</p>
                </div>
              </div>

              {/* Channel Badges */}
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                  <Globe className="w-3.5 h-3.5" /> Web Active
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-gray-400 text-xs font-bold">
                  <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Idle
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 border border-gray-200 text-gray-400 text-xs font-bold">
                  Instagram Idle
                </span>
              </div>

              <button 
                onClick={() => navigate('/forge')}
                className="p-2 text-gray-400 hover:text-black transition-colors"
              >
                <ArrowUpRight className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}