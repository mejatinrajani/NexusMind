import React from 'react';
import WorkspaceShell from '../layouts/WorkspaceShell';

export default function InstagramWorkspace({ navigate, user, onLogout }) {
  return (
    <WorkspaceShell type="instagram" navigate={navigate} user={user} onLogout={onLogout}>
      <div className="max-w-5xl">
        <h1 className="text-4xl font-black mb-4">Instagram Orchestration</h1>
        <p className="text-gray-400 font-medium mb-10">Connect your professional accounts and route DM intents through external n8n workflows.</p>
        
        {/* Instagram-specific UI components go here */}
        <div className="h-96 border border-pink-500/20 rounded-3xl bg-pink-500/5 flex items-center justify-center text-pink-700 font-mono text-sm">
          [ Instagram Orchestration Grid Rendering ]
        </div>
      </div>
    </WorkspaceShell>
  );
}