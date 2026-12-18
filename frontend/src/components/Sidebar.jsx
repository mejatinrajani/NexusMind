import React, { useState, useRef, useEffect } from 'react';

function HoldToDeleteRow({ onConfirm, label = 'Hold to delete' }) {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef(null);

  const startHold = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setHolding(true);
    timerRef.current = setTimeout(() => {
      setHolding(false);
      onConfirm();
    }, 700);
  };

  const cancelHold = (e) => {
    e.stopPropagation();
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      className="relative w-full text-left px-2.5 py-1.5 text-[12px] font-medium text-red-600 rounded overflow-hidden select-none flex items-center gap-2 hover:bg-red-50/70 transition-colors"
    >
      {/* Draining fill layer */}
      <span
        className="absolute inset-0 bg-red-600/15 origin-left pointer-events-none"
        style={{
          transform: holding ? 'scaleX(1)' : 'scaleX(0)',
          transition: holding ? 'transform 700ms linear' : 'transform 180ms ease-out',
        }}
      />
      <svg className="w-3.5 h-3.5 relative z-10 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
      <span className="relative z-10">{holding ? 'Keep holding...' : label}</span>
    </button>
  );
}

export default function Sidebar({
  bots, activeBotId, setActiveBotId, onCreateBot,
  threads, activeThreadId, setActiveThreadId, onCreateThread, onLogout,
  onRenameBot, onDeleteBot,
  onRenameThread, onDeleteThread,
  onTogglePinBot, onTogglePinThread,
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [newBotName, setNewBotName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search expand state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  // Origin-aware menu state: { type: 'bot' | 'thread', id: string } | null
  const [openMenu, setOpenMenu] = useState(null);
  const menuContainerRef = useRef(null);

  const [editingBotId, setEditingBotId] = useState(null);
  const [editBotName, setEditBotName] = useState('');
  const editBotInputRef = useRef(null);

  const [editingThreadId, setEditingThreadId] = useState(null);
  const [editThreadTitle, setEditThreadTitle] = useState('');
  const editThreadInputRef = useRef(null);

  useEffect(() => {
    if (editingBotId && editBotInputRef.current) editBotInputRef.current.focus();
    if (editingThreadId && editThreadInputRef.current) editThreadInputRef.current.focus();
  }, [editingBotId, editingThreadId]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Close origin-aware menu on outside click or Escape
  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openMenu]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!newBotName.trim()) return;
    setIsSubmitting(true);
    await onCreateBot(newBotName, 'You are a helpful AI assistant.');
    setIsCreating(false);
    setNewBotName('');
    setIsSubmitting(false);
  };

  const submitBotRename = () => {
    if (editBotName.trim() && editingBotId) onRenameBot(editingBotId, editBotName);
    setEditingBotId(null);
  };

  const submitThreadRename = () => {
    if (editThreadTitle.trim() && editingThreadId) onRenameThread(editingThreadId, editThreadTitle);
    setEditingThreadId(null);
  };

  const filteredBots = [...bots]
    .filter((b) => !searchQuery.trim() || b.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const sortedThreads = [...threads].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <div className="w-64 bg-[#F9FAFB] border-r border-gray-200/70 flex flex-col h-full flex-shrink-0 selection:bg-gray-200">
      <div className="h-20 flex items-center px-5">
        <div className="w-96 h-40 mt-4 flex items-center justify-center mr-3">
          <img src="/logo.png" alt="NexusMind Logo" className="w-96 h-32 object-contain" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 mt-4 py-4 pb-24 flex flex-col gap-7">
        {/* ================= WORKSPACES SECTION ================= */}
        <div>
          <div className="flex items-center justify-between mb-2.5 px-2 gap-1.5">
            {!searchOpen && (
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Workspaces
              </span>
            )}

            {/* Search expand: icon smoothly unrolls into an inline filter */}
            <div
              className={`flex items-center transition-all duration-200 ease-out ${
                searchOpen
                  ? 'flex-1 bg-white border border-gray-300 rounded-md px-2 py-1 shadow-2xs'
                  : 'w-6 justify-end'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (searchOpen) {
                    setSearchQuery('');
                    setSearchOpen(false);
                  } else {
                    setSearchOpen(true);
                  }
                }}
                className="text-gray-400 hover:text-gray-900 transition-colors flex-shrink-0"
                title={searchOpen ? 'Close search' : 'Filter workspaces'}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
                </svg>
              </button>
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchQuery('');
                    setSearchOpen(false);
                  }
                }}
                placeholder="Filter..."
                className={`text-[12px] bg-transparent focus:outline-none text-gray-800 placeholder-gray-400 transition-all duration-200 ${
                  searchOpen ? 'w-full ml-1.5 opacity-100' : 'w-0 opacity-0 pointer-events-none'
                }`}
              />
              {searchOpen && searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-gray-400 hover:text-gray-700 ml-1"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            <button
              onClick={() => setIsCreating(!isCreating)}
              className="text-gray-400 hover:text-gray-900 p-0.5 rounded hover:bg-gray-200/60 transition-all active:scale-90 flex-shrink-0"
              title="New workspace"
            >
              <svg
                className={`w-4 h-4 transition-transform duration-150 ${isCreating ? 'rotate-45 text-gray-900' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {isCreating && (
            <form onSubmit={handleCreateSubmit} className="mb-2.5 px-1 origin-top animate-origin-pop">
              <input
                type="text"
                autoFocus
                disabled={isSubmitting}
                placeholder="New workspace name..."
                className="w-full text-xs bg-white border border-gray-300 rounded-md px-2.5 py-1.5 focus:outline-none focus:border-gray-900 transition-colors"
                value={newBotName}
                onChange={(e) => setNewBotName(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && setIsCreating(false)}
              />
            </form>
          )}

          <div className="space-y-0.5">
            {filteredBots.map((bot) => {
              const isActive = activeBotId === bot.$id;
              const isMenuOpen = openMenu?.type === 'bot' && openMenu?.id === bot.$id;

              return (
                <div key={bot.$id} className="relative group">
                  {editingBotId === bot.$id ? (
                    <input
                      ref={editBotInputRef}
                      type="text"
                      value={editBotName}
                      onChange={(e) => setEditBotName(e.target.value)}
                      onBlur={submitBotRename}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') submitBotRename();
                        if (e.key === 'Escape') setEditingBotId(null);
                      }}
                      className="w-full text-[13px] font-medium bg-white border border-gray-900 rounded-md px-3 py-1.5 focus:outline-none"
                    />
                  ) : (
                    <div
                      onClick={() => setActiveBotId(bot.$id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && setActiveBotId(bot.$id)}
                      className={`relative w-full text-left px-3 py-2 rounded-md text-[13px] font-medium transition-all duration-150 flex items-center justify-between cursor-pointer ${
                        isActive
                          ? 'bg-white border border-gray-200/90 text-gray-900 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                          : 'text-gray-500 border border-transparent hover:bg-gray-200/45 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate pr-6">
                        <span
                          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors ${
                            isActive ? 'bg-emerald-500' : 'bg-gray-300 group-hover:bg-gray-400'
                          }`}
                        />
                        <span className="truncate">{bot.name}</span>
                        {bot.pinned && (
                          <svg className="w-3 h-3 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M5.083 9.403a.75.75 0 011.058-.094L8 10.871V3.25a.75.75 0 011.5 0v7.621l1.86-1.562a.75.75 0 11.963 1.146l-3.25 2.729a.75.75 0 01-.963 0l-3.25-2.729a.75.75 0 01-.093-1.052z" />
                          </svg>
                        )}
                      </div>

                      {/* Minimal trigger for origin-aware menu */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenu(isMenuOpen ? null : { type: 'bot', id: bot.$id });
                        }}
                        className={`p-1 rounded transition-all ${
                          isMenuOpen
                            ? 'opacity-100 bg-gray-100 text-gray-900'
                            : 'opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-900 hover:bg-gray-100'
                        }`}
                        title="Workspace actions"
                      >
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M6 10a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5.5 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM17 10a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                        </svg>
                      </button>
                    </div>
                  )}

                  {/* Origin-aware dropdown menu growing directly from the trigger button */}
                  {isMenuOpen && (
                    <div
                      ref={menuContainerRef}
                      style={{ transformOrigin: 'top right' }}
                      className="absolute right-1 top-full mt-1 w-40 bg-white border border-gray-200 rounded-md shadow-lg shadow-gray-900/5 p-1 z-30 animate-origin-pop"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePinBot(bot.$id, bot.pinned);
                          setOpenMenu(null);
                        }}
                        className="w-full text-left px-2.5 py-1.5 text-[12px] font-medium text-gray-700 hover:bg-gray-100 rounded flex items-center gap-2 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 2a.75.75 0 01.75.75v5.59l1.95-2.1a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 111.1-1.02l1.95 2.1V2.75A.75.75 0 0110 2z" clipRule="evenodd" />
                        </svg>
                        {bot.pinned ? 'Unpin' : 'Pin to top'}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditBotName(bot.name);
                          setEditingBotId(bot.$id);
                          setOpenMenu(null);
                        }}
                        className="w-full text-left px-2.5 py-1.5 text-[12px] font-medium text-gray-700 hover:bg-gray-100 rounded flex items-center gap-2 transition-colors"
                      >
                        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Rename
                      </button>
                      <div className="my-1 border-t border-gray-100" />
                      <HoldToDeleteRow
                        onConfirm={() => {
                          setOpenMenu(null);
                          onDeleteBot(bot.$id);
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ================= SESSIONS SECTION ================= */}
        {activeBotId && (
          <div>
            <div className="flex items-center justify-between mb-2.5 px-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sessions</span>
              <button
                onClick={onCreateThread}
                className="text-gray-400 hover:text-gray-900 p-0.5 rounded hover:bg-gray-200/60 transition-all active:scale-90"
                title="New session"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            <div className="space-y-0.5">
              {sortedThreads.map((thread) => {
                const isActive = activeThreadId === thread.$id;
                const isMenuOpen = openMenu?.type === 'thread' && openMenu?.id === thread.$id;

                return (
                  <div key={thread.$id} className="relative group">
                    {editingThreadId === thread.$id ? (
                      <input
                        ref={editThreadInputRef}
                        type="text"
                        value={editThreadTitle}
                        onChange={(e) => setEditThreadTitle(e.target.value)}
                        onBlur={submitThreadRename}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') submitThreadRename();
                          if (e.key === 'Escape') setEditingThreadId(null);
                        }}
                        className="w-full text-[12px] font-medium bg-white border border-gray-900 rounded-md px-3 py-1.5 focus:outline-none"
                      />
                    ) : (
                      <div
                        onClick={() => setActiveThreadId(thread.$id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && setActiveThreadId(thread.$id)}
                        className={`relative w-full text-left px-3 py-1.5 rounded-md text-[12px] font-medium transition-all duration-150 flex items-center justify-between cursor-pointer ${
                          isActive
                            ? 'bg-gray-200/70 text-gray-900'
                            : 'text-gray-500 hover:bg-gray-200/40 hover:text-gray-900'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 truncate pr-6">
                          {thread.pinned && (
                            <svg className="w-3 h-3 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M5.083 9.403a.75.75 0 011.058-.094L8 10.871V3.25a.75.75 0 011.5 0v7.621l1.86-1.562a.75.75 0 11.963 1.146l-3.25 2.729a.75.75 0 01-.963 0l-3.25-2.729a.75.75 0 01-.093-1.052z" />
                            </svg>
                          )}
                          <span className="truncate">{thread.title}</span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenu(isMenuOpen ? null : { type: 'thread', id: thread.$id });
                          }}
                          className={`p-1 rounded transition-all ${
                            isMenuOpen
                              ? 'opacity-100 bg-white text-gray-900'
                              : 'opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-900 hover:bg-white/80'
                          }`}
                          title="Session actions"
                        >
                          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M6 10a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5.5 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM17 10a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                          </svg>
                        </button>
                      </div>
                    )}

                    {isMenuOpen && (
                      <div
                        ref={menuContainerRef}
                        style={{ transformOrigin: 'top right' }}
                        className="absolute right-1 top-full mt-1 w-40 bg-white border border-gray-200 rounded-md shadow-lg shadow-gray-900/5 p-1 z-30 animate-origin-pop"
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onTogglePinThread(thread.$id, thread.pinned);
                            setOpenMenu(null);
                          }}
                          className="w-full text-left px-2.5 py-1.5 text-[12px] font-medium text-gray-700 hover:bg-gray-100 rounded flex items-center gap-2 transition-colors"
                        >
                          <svg className="w-3.5 h-3.5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 2a.75.75 0 01.75.75v5.59l1.95-2.1a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 111.1-1.02l1.95 2.1V2.75A.75.75 0 0110 2z" clipRule="evenodd" />
                          </svg>
                          {thread.pinned ? 'Unpin' : 'Pin session'}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditThreadTitle(thread.title);
                            setEditingThreadId(thread.$id);
                            setOpenMenu(null);
                          }}
                          className="w-full text-left px-2.5 py-1.5 text-[12px] font-medium text-gray-700 hover:bg-gray-100 rounded flex items-center gap-2 transition-colors"
                        >
                          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                          Rename
                        </button>
                        <div className="my-1 border-t border-gray-100" />
                        <HoldToDeleteRow
                          onConfirm={() => {
                            setOpenMenu(null);
                            onDeleteThread(thread.$id);
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-200/70">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 text-[12px] font-medium text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-200/50 transition-colors active:scale-[0.98]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Log out
        </button>
      </div>
    </div>
  );
}