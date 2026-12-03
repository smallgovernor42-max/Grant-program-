import {useRef, useState, type ChangeEvent, type KeyboardEvent} from 'react';
import {Bot, Image as ImageIcon, Paperclip, Send, Smile, X} from 'lucide-react';
import type {MessageAttachment} from '../types/chat';

interface MessageComposerProps {
  value: string;
  onChange: (val: string) => void;
  onSend: (text: string, attachments: MessageAttachment[]) => void;
  onAskAI: (text: string) => void;
  isAILoading: boolean;
  applicantName: string;
}

const QUICK_EMOJIS = ['👋', '✅', '📄', '🙌', '💬', '👍', '📌', '✨'];

export function MessageComposer({
  value,
  onChange,
  onSend,
  onAskAI,
  isAILoading,
  applicantName,
}: MessageComposerProps) {
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed && attachments.length === 0) return;
    onSend(trimmed, attachments);
    setAttachments([]);
    setEmojiOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelected = (
    e: ChangeEvent<HTMLInputElement>,
    type: 'document' | 'image'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const added: MessageAttachment[] = Array.from(files).map((file, idx) => {
      const kb = Math.max(1, Math.round(file.size / 1024));
      return {
        id: `att-${Date.now()}-${idx}`,
        name: file.name,
        type,
        size: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
        previewUrl: type === 'image' ? URL.createObjectURL(file) : undefined,
      };
    });
    setAttachments((prev) => [...prev, ...added]);
    e.target.value = '';
  };

  const handleInsertEmoji = (emoji: string) => {
    onChange(`${value}${emoji}`);
    setEmojiOpen(false);
  };

  return (
    <div className="border-t border-slate-200 bg-white px-3 sm:px-4 py-2.5 shrink-0">
      {attachments.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
            >
              <span className="max-w-[160px] truncate font-medium">{att.name}</span>
              <span className="text-slate-400 tabular-nums">{att.size}</span>
              <button
                type="button"
                onClick={() =>
                  setAttachments((prev) => prev.filter((item) => item.id !== att.id))
                }
                aria-label={`Remove ${att.name}`}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="relative rounded-xl border border-slate-200 bg-slate-50/60 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/15 transition-colors">
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${applicantName}... (Enter to send, Shift+Enter for new line)`}
          aria-label={`Message ${applicantName}`}
          className="w-full resize-none bg-transparent px-3.5 pt-2.5 pb-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
        />

        <div className="flex items-center justify-between gap-2 px-2 pb-2">
          <div className="flex items-center gap-0.5 relative">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => handleFileSelected(e, 'document')}
            />
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelected(e, 'image')}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach document"
              title="Attach document"
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <Paperclip className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setEmojiOpen((prev) => !prev)}
              aria-label="Insert emoji"
              aria-expanded={emojiOpen}
              title="Insert emoji"
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <Smile className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              aria-label="Attach image"
              title="Attach image"
              className="inline-flex items-center justify-center h-9 w-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <ImageIcon className="h-4 w-4" />
            </button>

            {emojiOpen && (
              <div
                role="dialog"
                aria-label="Choose emoji"
                className="absolute bottom-11 left-0 z-20 flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
              >
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleInsertEmoji(emoji)}
                    className="h-8 w-8 rounded-lg text-base hover:bg-slate-100 flex items-center justify-center"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isAILoading}
              onClick={() => onAskAI(value.trim())}
              title="Ask GrantConnect AI Assistant to respond in this thread"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <Bot className="h-3.5 w-3.5 text-blue-600" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>

            <button
              type="button"
              disabled={!value.trim() && attachments.length === 0}
              onClick={handleSubmit}
              aria-label="Send message"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
