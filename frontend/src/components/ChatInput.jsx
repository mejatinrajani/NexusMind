import React, { useRef, useEffect, useState } from 'react';

export default function ChatInput({ query, setQuery, handleChat, loading }) {
  const inputRef = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  useEffect(() => {
    if (!query && inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
  }, [query]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support voice input. Try Google Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0])
        .map((result) => result.transcript)
        .join('');

      setQuery(transcript);

      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
        inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 180)}px`;
      }
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
    setIsListening(true);
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA]/95 to-transparent pt-10 pb-6 px-6 pointer-events-none">
      <div className="max-w-3xl mx-auto pointer-events-auto">
        <form
          onSubmit={handleChat}
          className="flex items-end gap-2 bg-white border border-gray-200/90 shadow-sm rounded-xl px-3 py-2 focus-within:border-gray-900 focus-within:shadow-md transition-all duration-150"
        >
          <textarea
            ref={inputRef}
            placeholder={isListening ? 'Listening...' : 'Message your agent...'}
            className="flex-1 min-h-[36px] max-h-[180px] bg-transparent pl-2 pr-1 py-1.5 text-[14.5px] focus:outline-none text-gray-900 resize-none overflow-y-auto leading-6 placeholder-gray-400"
            rows="1"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (query.trim() && !loading) handleChat(e);
              }
            }}
            disabled={loading}
          />

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Crisp Modern Microphone Icon */}
            <button
              type="button"
              onClick={toggleListening}
              disabled={loading}
              className={`w-9 h-9 rounded-lg transition-all duration-150 flex items-center justify-center active:scale-95 ${
                isListening
                  ? 'bg-red-50 text-red-600 ring-1 ring-red-200 animate-pulse'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
              }`}
              title={isListening ? 'Stop dictation' : 'Voice input'}
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.85"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="2.5" width="6" height="11" rx="3" fill={isListening ? 'currentColor' : 'none'} />
                <path d="M5.5 10.5a6.5 6.5 0 0 0 13 0" />
                <line x1="12" y1="17" x2="12" y2="21" />
                <line x1="9" y1="21" x2="15" y2="21" />
              </svg>
            </button>

            {/* Larger, Centered Send Button */}
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="group w-9 h-9 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-100 disabled:text-gray-400 transition-all duration-150 active:scale-95 flex items-center justify-center"
              title="Send message"
            >
              {loading ? (
                <svg className="w-5 h-5 animate-spin text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3.5" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5 transition-transform duration-150 group-hover:-translate-y-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              )}
            </button>
          </div>
        </form>

        <div className="text-center mt-2.5">
          <span className="text-[11px] text-gray-400 font-medium">
            Nexus AI can make mistakes. Verify critical logic.
          </span>
        </div>
      </div>
    </div>
  );
}