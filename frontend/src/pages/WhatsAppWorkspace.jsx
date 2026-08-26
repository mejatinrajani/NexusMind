import React from 'react';
import WorkspaceShell from '../layouts/WorkspaceShell';

export default function WhatsAppWorkspace({ navigate, user, onLogout }) {
  return (
    <WorkspaceShell type="whatsapp" navigate={navigate} user={user} onLogout={onLogout}>
      <div className="max-w-5xl">
        <h1 className="text-4xl font-black mb-4">WhatsApp Business API</h1>
        <p className="text-gray-400 font-medium mb-10">Manage telecom integrations, webhook event streams, and automated outbound messaging.</p>
        
        {/* WhatsApp-specific UI components go here */}
        <div className="h-96 border border-emerald-500/20 rounded-3xl bg-emerald-500/5 flex items-center justify-center text-emerald-700 font-mono text-sm">
          [ WhatsApp Live Feed Rendering ]
        </div>
      </div>
    </WorkspaceShell>
  );
}