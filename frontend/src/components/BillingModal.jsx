import React from 'react';

export default function BillingModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden border border-gray-100">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <div>
            <h3 className="text-xl font-bold text-gray-900">NexusMind Enterprise Plans</h3>
            <p className="text-xs text-gray-500 mt-0.5">Scalable Agentic GraphRAG infrastructure tier selection</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-lg">✕</button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Free Tier */}
          <div className="border border-gray-200 rounded-2xl p-6 flex flex-col justify-between hover:border-gray-300 transition-all">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Starter</span>
              <div className="text-3xl font-extrabold text-gray-900 mt-2">$0 <span className="text-sm font-normal text-gray-500">/mo</span></div>
              <ul className="mt-6 space-y-3 text-xs text-gray-600">
                <li className="flex items-center gap-2">✓ 1 Active Workspace</li>
                <li className="flex items-center gap-2">✓ Standard Vector RAG (ChromaDB)</li>
                <li className="flex items-center gap-2">✓ 5 Document Uploads / Month</li>
              </ul>
            </div>
            <button className="mt-8 w-full py-2.5 rounded-xl border border-gray-300 font-semibold text-xs text-gray-700 bg-gray-50 hover:bg-gray-100">
              Current Tier
            </button>
          </div>

          {/* Pro Tier */}
          <div className="border-2 border-indigo-600 rounded-2xl p-6 flex flex-col justify-between bg-indigo-50/20 relative shadow-lg">
            <span className="absolute -top-3 right-6 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-full tracking-wider uppercase">
              Recommended
            </span>
            <div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Enterprise Pro</span>
              <div className="text-3xl font-extrabold text-gray-900 mt-2">$29 <span className="text-sm font-normal text-gray-500">/mo</span></div>
              <ul className="mt-6 space-y-3 text-xs text-gray-700">
                <li className="flex items-center gap-2 font-semibold text-gray-900">✓ Unlimited Workspaces</li>
                <li className="flex items-center gap-2 font-semibold text-emerald-700">✓ Hybrid Agentic GraphRAG (Neo4j)</li>
                <li className="flex items-center gap-2">✓ FlashRank Cross-Encoder Reranking</li>
                <li className="flex items-center gap-2">✓ Self-RAG Hallucination Protection</li>
                <li className="flex items-center gap-2">✓ ⚡ LRU Semantic Caching Enabled</li>
              </ul>
            </div>
            <button className="mt-8 w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-semibold text-xs text-white shadow-md transition-all">
              Upgrade Workspace
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}