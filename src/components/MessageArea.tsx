import {useEffect, useRef} from 'react';
import {Bot, MessageSquare, Search, X} from 'lucide-react';
import type {ChatMessage} from '../types/chat';
import {MessageBubble} from './MessageBubble';

interface MessageAreaProps {
  messages: ChatMessage[];
  applicantName: string;
  showSearch: boolean;
  messageSearchQuery: string;
  onChangeMessageSearchQuery: (q: string) => void;
  onCloseSearch: () => void;
  isAILoading: boolean;
}

export function MessageArea({
  messages,
  applicantName,
  showSearch,
  messageSearchQuery,
  onChangeMessageSearchQuery,
  onCloseSearch,
  isAILoading,
}: MessageAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages.length, isAILoading]);

  const filteredMessages = messageSearchQuery.trim()
    ? messages.filter((m) =>
        m.text.toLowerCase().includes(messageSearchQuery.trim().toLowerCase())
      )
    : messages;

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-50/70">
      {showSearch && (
        <div className="px-4 py-2 bg-white border-b border-slate-200 flex items-center gap-2 shrink-0">
          <Search className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={messageSearchQuery}
            onChange={(e) => onChangeMessageSearchQuery(e.target.value)}
            placeholder={`Search messages with ${applicantName}...`}
            aria-label="Search messages in current conversation"
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {messageSearchQuery && (
            <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
              {filteredMessages.length} match{filteredMessages.length === 1 ? '' : 'es'}
            </span>
          )}
          <button
            type="button"
            onClick={onCloseSearch}
            aria-label="Close message search"
            className="p-1.5 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div
        role="log"
        aria-live="polite"
        aria-label={`Message history with ${applicantName}`}
        className="flex-1 overflow-y-auto gc-scroll px-3 sm:px-5 py-4 space-y-4"
      >
        <div className="flex justify-center">
          <span className="text-[11px] font-medium text-slate-500 bg-white border border-slate-200 rounded-md px-2.5 py-1">
            Community Innovation Grant — DEMO · Thread History
          </span>
        </div>

        {filteredMessages.length === 0 ? (
          <div className="py-12 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              {messageSearchQuery
                ? 'No messages match your search'
                : 'No messages in this conversation yet'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {messageSearchQuery
                ? 'Try a different keyword or clear the search filter.'
                : 'Send a message below or request an AI checklist to start.'}
            </p>
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              highlightTerm={messageSearchQuery}
            />
          ))
        )}

        {isAILoading && (
          <div className="flex items-start">
            <div className="rounded-2xl rounded-bl-md bg-sky-50 border border-sky-200 px-4 py-3 text-xs text-blue-800 flex items-center gap-2">
              <Bot className="h-4 w-4 text-blue-600 animate-pulse" />
              <span>GrantConnect AI Assistant is preparing a response...</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
