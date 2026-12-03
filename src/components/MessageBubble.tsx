import {Bot, FileText} from 'lucide-react';
import type {ChatMessage} from '../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  highlightTerm?: string;
}

function renderHighlightedText(text: string, term?: string) {
  if (!term || !term.trim()) {
    return text;
  }
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    regex.test(part) ? (
      <mark key={idx} className="bg-amber-200 text-slate-900 rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function MessageBubble({message, highlightTerm}: MessageBubbleProps) {
  const isAdmin = message.sender === 'admin';
  const isAI = message.sender === 'ai';

  return (
    <div className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[85%] sm:max-w-[74%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed ${
          isAdmin
            ? 'bg-blue-600 text-white rounded-br-md'
            : isAI
              ? 'bg-sky-50 border border-sky-200 text-slate-900 rounded-bl-md'
              : 'bg-white border border-slate-200 text-slate-900 rounded-bl-md'
        }`}
      >
        {isAI && (
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-blue-700">
            <Bot className="h-3.5 w-3.5 shrink-0" />
            <span>GrantConnect AI · Demo</span>
          </div>
        )}

        <p className="whitespace-pre-wrap break-words">
          {renderHighlightedText(message.text, highlightTerm)}
        </p>

        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-2.5 space-y-2">
            {message.attachments.map((att) =>
              att.type === 'image' && att.previewUrl ? (
                <div key={att.id} className="overflow-hidden rounded-lg border border-slate-200/60 bg-slate-100">
                  <img
                    src={att.previewUrl}
                    alt={att.name}
                    referrerPolicy="no-referrer"
                    className="max-h-48 w-full object-cover"
                  />
                  <div className={`px-2.5 py-1 text-[11px] truncate ${isAdmin ? 'text-blue-100 bg-blue-700/60' : 'text-slate-600 bg-white'}`}>
                    {att.name} · {att.size}
                  </div>
                </div>
              ) : (
                <div
                  key={att.id}
                  className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs ${
                    isAdmin
                      ? 'bg-blue-700/70 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-700'
                  }`}
                >
                  <FileText className="h-4 w-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{att.name}</p>
                    <p className={`text-[11px] tabular-nums ${isAdmin ? 'text-blue-100' : 'text-slate-500'}`}>
                      {att.size}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>

      <div className="mt-1 px-1 flex items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
        <span>{isAdmin ? 'You' : message.senderName}</span>
        <span aria-hidden="true">·</span>
        <span>{message.timestamp}</span>
      </div>
    </div>
  );
}
