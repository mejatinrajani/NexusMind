import React from 'react';
import { FileText, Database, Activity } from 'lucide-react';

export default function KnowledgeMatrix({ 
  uploadedDocs, 
  currentBot, 
  setIsGraphOpen 
}) {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-black">Knowledge Graph Matrix</h2>
          <p className="text-xs text-gray-500 mt-1">Uploaded document training context and relational entity maps.</p>
        </div>

        <button 
          onClick={() => setIsGraphOpen(true)}
          className="flex items-center gap-2 px-5 py-3 text-xs font-bold text-white bg-black hover:bg-gray-800 rounded-xl transition-all shadow-md"
        >
          <Activity className="w-4 h-4 text-emerald-400" />
          Visualize Graph Topology
        </button>
      </div>

      {/* Uploaded Documents List */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <span className="text-xs font-mono font-bold text-gray-400 uppercase">
            Ingested Source Files ({uploadedDocs.length})
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {uploadedDocs.length === 0 ? (
            <div className="p-12 text-center text-sm font-medium text-gray-400">
              No files uploaded to this workspace context yet.
            </div>
          ) : (
            uploadedDocs.map((doc) => (
              <div key={doc.$id} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center text-black">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">{doc.file_name}</h4>
                    <p className="text-xs font-mono text-gray-400">Bot ID: {doc.chatbot_id}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                    <Database className="w-3 h-3" /> Indexed in Chroma & Neo4j
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}