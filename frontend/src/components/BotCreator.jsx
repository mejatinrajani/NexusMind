import React, { useState, useEffect, useRef } from 'react';
import { databases, CONFIG } from '../lib/appwrite';
import { ID } from 'appwrite';

export default function BotCreator({ currentBot, BACKEND_URL, uploadedDocs = [], setUploadedDocs, isSyncing, setIsSyncing }) {
  const [name, setName] = useState(currentBot?.name || '');
  const [prompt, setPrompt] = useState(currentBot?.system_prompt || '');
  const [isPublic, setIsPublic] = useState(currentBot?.is_public || false);
  const [isSquashing, setIsSquashing] = useState(false);
  const squashTimer = useRef(null);

  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'success' | 'error' | null

  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    setName(currentBot?.name || '');
    setPrompt(currentBot?.system_prompt || '');
    setIsPublic(currentBot?.is_public || false);
    setSaveStatus(null);
    setUploadError('');
    setFiles([]);
  }, [currentBot?.$id]);

  useEffect(() => {
    return () => {
      if (squashTimer.current) clearTimeout(squashTimer.current);
    };
  }, []);

  const handleTogglePublic = () => {
    if (isSyncing || isSaving) return;
    setIsSquashing(true);
    setIsPublic((prev) => !prev);
    if (squashTimer.current) clearTimeout(squashTimer.current);
    squashTimer.current = setTimeout(() => setIsSquashing(false), 150);
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveStatus(null);

    try {
      await databases.updateDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.CHATBOTS, currentBot.$id, {
        name,
        system_prompt: prompt,
        is_public: isPublic,
      });

      await fetch(`${BACKEND_URL}/bots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chatbot_id: currentBot.$id, name, system_prompt: prompt }),
      });

      currentBot.is_public = isPublic;
      currentBot.name = name;
      currentBot.system_prompt = prompt;

      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyLink = (e) => {
    e.preventDefault();
    navigator.clipboard.writeText(`${window.location.origin}/bot/${currentBot.$id}`);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const [isDragging, setIsDragging] = useState(false);

  const handleFileAdd = (e) => {
    const incoming = Array.from(e.target.files || []);
    if (incoming.length === 0) return;

    setFiles((prev) => {
      const seen = new Set(prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`));
      const uniqueNew = incoming.filter((f) => !seen.has(`${f.name}-${f.size}-${f.lastModified}`));
      return [...prev, ...uniqueNew];
    });

    setUploadError('');
    setIsDragging(false);
    // Reset input so adding more files (or re-adding a removed file) always fires onChange
    e.target.value = '';
  };

  const handleRemoveQueuedFile = (indexToRemove) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleBatchUpload = async (e) => {
    e.preventDefault();
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadError('');

    try {
      const docPromises = files.map((file) =>
        databases.createDocument(CONFIG.DATABASE_ID, CONFIG.COLLECTIONS.DOCUMENTS, ID.unique(), {
          chatbot_id: currentBot.$id,
          name: file.name,
          status: 'processing',
          storage_id: 'pending',
        })
      );
      const newDocs = await Promise.all(docPromises);
      setUploadedDocs((prev) => [...newDocs, ...prev]);

      const formData = new FormData();
      formData.append('chatbot_id', currentBot.$id);
      files.forEach((file) => formData.append('files', file));

      const res = await fetch(`${BACKEND_URL}/ingest/batch`, { method: 'POST', body: formData });
      if (res.ok) {
        setFiles([]);
        setIsSyncing(true);
      } else {
        setUploadError('Failed to transfer files to extraction engine.');
      }
    } catch (err) {
      setUploadError('Network timeout during upload.');
    } finally {
      setIsUploading(false);
    }
  };

  if (!currentBot) return null;

  // Toggle squash geometry: stretches 14px -> 20px mid-slide, then snaps round
  const knobLeft = isPublic ? (isSquashing ? 17 : 23) : 3;
  const knobWidth = isSquashing ? 20 : 14;

  return (
    <div className="flex-1 overflow-y-auto bg-white selection:bg-gray-100">
      <div className="max-w-2xl mx-auto px-8 py-11 flex flex-col gap-11 animate-handoff">
        {/* Header */}
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-gray-900">Workspace Settings</h2>
          <p className="text-[13px] text-gray-500 mt-1">Configure your agent's identity and semantic knowledge base.</p>
        </div>

        {/* Configuration Section */}
        <section className="flex flex-col gap-5">
          <div className="border-b border-gray-100 pb-2">
            <h3 className="text-[13px] font-semibold text-gray-900">Identity</h3>
          </div>

          <form className="flex flex-col gap-5" onSubmit={handleSaveConfig}>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">Display Name</label>
              <input
                type="text"
                className="w-full bg-transparent border-b border-transparent hover:border-gray-200 focus:border-gray-900 text-lg font-medium text-gray-900 placeholder-gray-300 focus:outline-none py-1 transition-colors"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name your agent..."
                disabled={isSyncing || isSaving}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">System Instructions</label>
              <textarea
                rows="4"
                className="w-full bg-[#F9FAFB] border border-gray-200/80 rounded-lg p-3.5 text-[13px] font-mono text-gray-700 leading-relaxed focus:outline-none focus:bg-white focus:border-gray-900 transition-colors resize-none"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Define the agent's core behavior, tone, and operational boundaries..."
                disabled={isSyncing || isSaving}
              />
            </div>

            {/* Public Access with Toggle Squash */}
            <div className="flex items-center justify-between bg-[#F9FAFB] px-4 py-3.5 rounded-lg border border-gray-200/70">
              <div>
                <h4 className="text-[13px] font-semibold text-gray-900">Public Access</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">Allow anyone to chat with this agent via a public link.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isPublic}
                onClick={handleTogglePublic}
                disabled={isSyncing || isSaving}
                className={`relative w-10 h-5 rounded-full transition-colors duration-200 focus:outline-none disabled:opacity-50 ${
                  isPublic ? 'bg-emerald-500' : 'bg-gray-200'
                }`}
              >
                <span
                  className="absolute top-[3px] h-3.5 rounded-full bg-white shadow-sm"
                  style={{
                    left: `${knobLeft}px`,
                    width: `${knobWidth}px`,
                    transition: 'left 220ms cubic-bezier(0.34, 1.45, 0.64, 1), width 140ms ease-out',
                  }}
                />
              </button>
            </div>

            {/* Button-to-Progress Morph */}
            <div className="flex items-center gap-4 mt-1 h-9">
              <button
                type="submit"
                disabled={isSyncing || isSaving}
                className={`relative overflow-hidden transition-all duration-200 flex items-center justify-center ${
                  isSaving
                    ? 'w-36 h-1.5 rounded-full bg-gray-200 cursor-wait'
                    : 'min-w-[144px] h-9 px-5 rounded-md bg-gray-900 text-white text-[12px] font-semibold hover:bg-gray-800 active:scale-[0.98] disabled:opacity-60'
                }`}
              >
                {isSaving ? (
                  <span className="absolute inset-y-0 left-0 w-2/5 bg-gray-900 rounded-full animate-progress-sweep" />
                ) : (
                  'Save Configuration'
                )}
              </button>

              {saveStatus === 'success' && !isSaving && (
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-600 animate-handoff">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 13l4 4L19 7" />
                  </svg>
                  Committed
                </span>
              )}
              {saveStatus === 'error' && !isSaving && (
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-red-600 animate-handoff">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Failed to save
                </span>
              )}
            </div>
          </form>

          {/* Embed Snippet Generator */}
          {isPublic && (
            <div
              style={{ transformOrigin: 'top center' }}
              className="mt-1 p-4 bg-emerald-50/40 border border-emerald-200/70 rounded-lg animate-origin-pop"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                <h3 className="text-[13px] font-semibold text-gray-900">Website Embed Code</h3>
              </div>
              <p className="text-[11px] text-gray-600 mb-3">Copy this snippet to inject the agent into any HTML, React, or WordPress site.</p>

              <div className="relative group">
                <textarea
                  readOnly
                  className="w-full text-[11px] font-mono bg-gray-900 text-emerald-400 p-3.5 rounded-md resize-none focus:outline-none selection:bg-emerald-900"
                  rows="5"
                  value={`<iframe \n  src="${window.location.origin}/bot/${currentBot.$id}" \n  width="100%" \n  height="600px" \n  frameborder="0" \n  style="border-radius: 8px; border: 1px solid #e5e7eb;">\n</iframe>`}
                  onClick={(e) => {
                    e.target.select();
                    navigator.clipboard.writeText(e.target.value);
                  }}
                  title="Click to copy"
                />
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-white/10 backdrop-blur text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  Click to copy
                </div>
              </div>

              <div className="mt-3.5 pt-3.5 border-t border-emerald-200/50">
                <h4 className="text-[11px] font-semibold text-gray-900 mb-1.5">Direct Share Link</h4>
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    type="text"
                    className="flex-1 bg-white border border-emerald-200 text-emerald-700 text-[11px] font-mono px-3 py-1.5 rounded-md focus:outline-none"
                    value={`${window.location.origin}/bot/${currentBot.$id}`}
                    onClick={(e) => e.target.select()}
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-md transition-all active:scale-95 whitespace-nowrap flex items-center gap-1.5 ${
                      linkCopied
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-600'
                    }`}
                  >
                    {linkCopied ? 'Copied' : 'Copy Link'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Knowledge Section */}
        <section className="flex flex-col gap-5">
          <div className="border-b border-gray-100 pb-2">
            <h3 className="text-[13px] font-semibold text-gray-900">Knowledge Context</h3>
          </div>

          <form onSubmit={handleBatchUpload} className="flex flex-col gap-3.5">
            {isSyncing ? (
              <div className="border border-blue-200/70 bg-blue-50/40 rounded-lg p-7 flex flex-col items-center justify-center text-center animate-handoff">
                <div className="w-40 h-1 bg-blue-100 rounded-full overflow-hidden mb-4 relative">
                  <span className="absolute inset-y-0 left-0 w-2/5 bg-blue-600 rounded-full animate-progress-sweep" />
                </div>
                <h4 className="text-[13px] font-semibold text-gray-900">Constructing Knowledge Graph</h4>
                <p className="text-[11px] text-gray-500 mt-1 max-w-[260px]">
                  Extracting chunks, generating embeddings, and mapping entity relationships.
                </p>
              </div>
            ) : (
              <div
                className={`relative group border border-dashed rounded-lg p-6 text-center transition-colors duration-150 ${
                  isDragging
                    ? 'border-gray-900 bg-gray-100/70'
                    : files.length > 0
                      ? 'border-gray-400 bg-gray-50/50 hover:border-gray-900 cursor-pointer'
                      : 'border-gray-200 hover:border-gray-400 bg-white cursor-pointer'
                }`}
              >
                <input
                  type="file"
                  multiple
                  accept=".pdf,.txt,.md,.docx,.csv,.json,.png,.jpg,.jpeg"
                  className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  onDragEnter={() => setIsDragging(true)}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={() => setIsDragging(false)}
                  onChange={handleFileAdd}
                  disabled={isUploading}
                />
                <div className="flex flex-col items-center gap-1.5 pointer-events-none">
                  <svg
                    className={`w-5 h-5 transition-transform duration-150 group-hover:scale-110 ${
                      files.length > 0 || isDragging ? 'text-gray-900' : 'text-gray-400'
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="text-[13px] font-medium text-gray-900">
                    {files.length > 0
                      ? 'Drop or click to add more files'
                      : 'Drag & drop or click to add files'}
                  </span>
                  <span className="text-[11px] text-gray-400">PDF, DOCX, MD, TXT, CSV, Images</span>
                </div>
              </div>
            )}

            {/* Queued Files Staging List (removable before extraction) */}
            {files.length > 0 && !isSyncing && (
              <div className="border border-gray-200/80 rounded-lg bg-[#FAFAFA] px-3 py-2 animate-handoff">
                <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-200/60">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    Queued ({files.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setFiles([])}
                    disabled={isUploading}
                    className="text-[11px] font-medium text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50"
                  >
                    Clear all
                  </button>
                </div>

                <div className="divide-y divide-gray-200/50">
                  {files.map((file, idx) => (
                    <div
                      key={`${file.name}-${file.size}-${file.lastModified}`}
                      className="flex items-center justify-between py-1.5 gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-gray-900 flex-shrink-0" />
                        <span className="text-[12px] font-medium text-gray-800 truncate">{file.name}</span>
                        <span className="text-[10px] font-mono text-gray-400 flex-shrink-0">
                          {formatFileSize(file.size)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveQueuedFile(idx)}
                        disabled={isUploading}
                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors flex-shrink-0 disabled:opacity-40"
                        title="Remove file"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {uploadError && (
              <div className="text-[11px] font-medium text-red-600 bg-red-50 px-3 py-2.5 rounded-md border border-red-200/70 flex items-center gap-2">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {uploadError}
              </div>
            )}

            {/* Button-to-Progress Morph for Upload */}
            {files.length > 0 && !isSyncing && (
              <div className="h-10 flex items-center justify-center">
                <button
                  type="submit"
                  disabled={isUploading}
                  className={`relative overflow-hidden transition-all duration-200 flex items-center justify-center ${
                    isUploading
                      ? 'w-full h-1.5 rounded-full bg-gray-200 cursor-wait'
                      : 'w-full h-10 bg-gray-900 text-white text-[12px] font-semibold rounded-md hover:bg-gray-800 active:scale-[0.99]'
                  }`}
                >
                  {isUploading ? (
                    <span className="absolute inset-y-0 left-0 w-1/3 bg-gray-900 rounded-full animate-progress-sweep" />
                  ) : (
                    `Commence Extraction Pipeline (${files.length} ${files.length === 1 ? 'file' : 'files'})`
                  )}
                </button>
              </div>
            )}
          </form>

          {/* Active Documents List */}
          {uploadedDocs.length > 0 && (
            <div className="mt-2 flex flex-col divide-y divide-gray-100 border border-gray-200/70 rounded-lg px-3.5">
              {uploadedDocs.map((doc) => (
                <div key={doc.$id} className="flex items-center justify-between py-2.5 group">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded bg-gray-50 border border-gray-200/80 flex items-center justify-center text-gray-400 flex-shrink-0">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <span className="text-[13px] text-gray-700 font-medium truncate">{doc.name}</span>
                  </div>
                  {doc.status === 'processing' ? (
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-blue-600 flex-shrink-0 ml-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                      Syncing
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/70 flex-shrink-0 ml-3">
                      Active
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}