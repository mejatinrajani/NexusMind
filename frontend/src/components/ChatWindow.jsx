import React, { useRef, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const BR_TOKEN = '§§BR§§';

function sanitizeMarkdown(text = '') {
  return String(text).replace(/<br\s*\/?>/gi, BR_TOKEN);
}

function renderWithLineBreaks(children) {
  return React.Children.map(children, (child) => {
    if (typeof child === 'string' && child.includes(BR_TOKEN)) {
      const parts = child.split(BR_TOKEN);
      return parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {part}
          {idx < parts.length - 1 && <br />}
        </React.Fragment>
      ));
    }
    if (React.isValidElement(child) && child.props?.children) {
      return React.cloneElement(child, {
        ...child.props,
        children: renderWithLineBreaks(child.props.children),
      });
    }
    return child;
  });
}

export default function ChatWindow({
  messages,
  loading,
  chatbotId,
  showToast,
  onFeedback,
}) {
  const bottomRef = useRef(null);
  const [copiedIdx, setCopiedIdx] = useState(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
    if (showToast) showToast('Copied to clipboard');
  };

  return (
    <div className="flex-1 overflow-y-auto px-6 pt-8 pb-40 flex flex-col scroll-smooth bg-[#FAFAFA]">
      {/* Empty State */}
      {messages.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center h-full text-center gap-4 mt-10 animate-handoff">
          <div className="w-11 h-11 bg-gray-900 rounded-lg flex items-center justify-center border border-gray-800">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-gray-900">Agentic Engine Ready</h3>
            <p className="text-[12px] text-gray-500 max-w-[320px] mt-1">
              Workspace{' '}
              <code className="bg-gray-200/70 text-gray-700 px-1.5 py-0.5 rounded text-[11px] font-mono">
                {chatbotId}
              </code>
            </p>
          </div>
        </div>
      )}

      {/* Messages Feed */}
      <div className="flex flex-col gap-7 w-full max-w-3xl mx-auto">
        {messages.map((msg, idx) =>
          msg.role === 'user' ? (
            /* User Message: Right-aligned, no "U" box */
            <div key={msg.$id || idx} className="flex justify-end w-full animate-handoff">
              <div className="max-w-[75%] bg-[#EFEFF2] text-gray-900 border border-gray-200/70 rounded-xl rounded-br-sm px-4 py-2.5 text-[14.5px] leading-relaxed whitespace-pre-wrap break-words">
                {msg.content}
              </div>
            </div>
          ) : (
            /* Nexus Agent Reply: Left-aligned */
            <div key={msg.$id || idx} className="flex items-start gap-3.5 w-full text-[14.5px] leading-relaxed group animate-handoff">
              <div className="flex-shrink-0 mt-0.5">
                <div className="w-12 h-12 border border-gray-200/80 rounded-md flex items-center justify-center overflow-hidden p-0.5">
                  <img
                    src="/favicon.png"
                    alt="Nexus Agent"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <div className="flex-1 min-w-0">

                <div className="text-gray-800 text-[14.5px] leading-7 w-full overflow-hidden">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      table: ({ node, ...props }) => (
                        <div className="my-3.5 overflow-x-auto rounded-lg border border-gray-200 bg-white">
                          <table className="min-w-full divide-y divide-gray-200 text-[13px] text-left" {...props} />
                        </div>
                      ),
                      th: ({ node, children, ...props }) => (
                        <th className="bg-gray-50 px-3.5 py-2.5 font-semibold text-gray-700" {...props}>
                          {renderWithLineBreaks(children)}
                        </th>
                      ),
                      td: ({ node, children, ...props }) => (
                        <td className="px-3.5 py-2.5 border-t border-gray-100 text-gray-600 align-top leading-6" {...props}>
                          {renderWithLineBreaks(children)}
                        </td>
                      ),
                      p: ({ node, children, ...props }) => (
                        <p className="mb-3.5 last:mb-0" {...props}>
                          {renderWithLineBreaks(children)}
                        </p>
                      ),
                      ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-3.5 space-y-1" {...props} />,
                      ol: ({ node, ...props }) => <ol className="list-decimal pl-5 mb-3.5 space-y-1" {...props} />,
                      li: ({ node, children, ...props }) => <li {...props}>{renderWithLineBreaks(children)}</li>,
                      strong: ({ node, ...props }) => <strong className="font-semibold text-gray-900" {...props} />,
                      a: ({ node, ...props }) => <a className="text-blue-600 hover:underline" {...props} />,
                      code: ({ node, inline, ...props }) =>
                        inline ? (
                          <code className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-[12.5px] font-mono" {...props} />
                        ) : (
                          <pre className="bg-gray-900 text-gray-100 p-3.5 rounded-lg overflow-x-auto my-3.5 text-[12.5px] font-mono">
                            <code {...props} />
                          </pre>
                        ),
                    }}
                  >
                    {sanitizeMarkdown(msg.content)}
                  </ReactMarkdown>
                </div>

                {/* Hover Actions */}
                <div className="mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                  <button
                    onClick={() => handleCopy(msg.content, idx)}
                    className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-200/60 rounded transition-colors active:scale-95"
                    title="Copy response"
                  >
                    {copiedIdx === idx ? (
                      <svg className="w-3.5 h-3.5 text-emerald-600 animate-like-settle" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                  </button>
                  <button
                    onClick={() => onFeedback && onFeedback(msg.$id || msg.id, msg.feedback === 'like' ? null : 'like')}
                    className={`p-1.5 rounded transition-colors active:scale-95 ${
                      msg.feedback === 'like'
                        ? 'text-emerald-600 bg-emerald-50'
                        : 'text-gray-400 hover:text-emerald-600 hover:bg-gray-200/60'
                    }`}
                    title="Mark helpful"
                  >
                    <svg
                      className={`w-3.5 h-3.5 ${msg.feedback === 'like' ? 'animate-like-settle' : ''}`}
                      fill={msg.feedback === 'like' ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )
        )}

        {/* Skeleton Handoff Loader */}
        {loading && (
          <div className="flex items-start gap-3.5 w-full animate-handoff">
            <div className="w-7 h-7 bg-gray-900 rounded-md flex items-center justify-center text-white flex-shrink-0 mt-0.5">
              <svg className="w-3.5 h-3.5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0 space-y-2.5 pt-0.5">
              <div className="flex items-center gap-2">
                <span className="text-gray-900 font-semibold text-[12px]">Nexus Agent</span>
                <span className="text-[10px] font-medium text-gray-400">Thinking...</span>
              </div>
              <div className="h-3 w-11/12 rounded skeleton-line" />
              <div className="h-3 w-4/5 rounded skeleton-line" />
              <div className="h-3 w-3/5 rounded skeleton-line" />
            </div>
          </div>
        )}
        <div ref={bottomRef} className="h-4" />
      </div>
    </div>
  );
}