import React from 'react';

// --- Custom Crisp SVGs ---
const IconArrowUp = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>;
const IconMic = ({ className }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M19 10v2a7 7 0 01-14 0v-2m7 6v4m-3-4h6M12 4a3 3 0 00-3 3v4a3 3 0 006 0V7a3 3 0 00-3-3z" /></svg>;
const IconStop = ({ className }) => <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className}><rect x="6" y="6" width="12" height="12" rx="2" /></svg>;

export default function ChatInput({ query, setQuery, handleChat, loading }) {
  
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleChat(e);
    }
  };

  return (
    // 🚀 FIX: Absolute positioning with a solid white gradient fade at the top
    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-white via-white to-transparent pt-10 pb-6 px-8 z-10">
      <div className="max-w-4xl mx-auto">
        <form 
          onSubmit={handleChat} 
          className="relative flex items-center bg-white border border-gray-200 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus-within:border-gray-900 focus-within:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all overflow-hidden pl-4 pr-2 py-2"
        >
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Message your agent..."
            className="flex-1 max-h-32 min-h-[44px] bg-transparent border-none focus:ring-0 resize-none py-3 text-sm text-gray-900 placeholder-gray-400 outline-none scrollbar-hide"
            rows="1"
            disabled={loading}
          />
          
          <div className="flex items-center gap-1 shrink-0 ml-2">
            <button 
              type="button"
              className="p-2.5 text-gray-400 hover:text-gray-900 transition-colors rounded-xl"
            >
              <IconMic className="w-5 h-5" />
            </button>
            
            <button
              type="submit"
              disabled={!query.trim() || loading}
              className={`p-2.5 rounded-xl flex items-center justify-center transition-all ${
                query.trim() && !loading
                  ? 'bg-black text-white hover:bg-gray-800 shadow-md'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              {loading ? <IconStop className="w-5 h-5" /> : <IconArrowUp className="w-5 h-5" />}
            </button>
          </div>
        </form>
        
        <div className="text-center mt-3">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Nexus AI can make mistakes. Verify critical logic.
          </span>
        </div>
      </div>
    </div>
  );
}