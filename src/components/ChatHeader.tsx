import {useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  Check,
  CreditCard,
  Info,
  MailOpen,
  MoreHorizontal,
  Search,
  UserCheck,
} from 'lucide-react';
import type {Applicant} from '../types/applicant';
import type {Conversation} from '../types/chat';
import {Avatar} from './Avatar';

interface ChatHeaderProps {
  applicant: Applicant;
  conversation: Conversation;
  onBackMobile: () => void;
  showSearch: boolean;
  onToggleSearch: () => void;
  showDetails: boolean;
  onToggleDetails: () => void;
  onToggleRead: () => void;
  onToggleAssigned: () => void;
  onOpenPaymentDemo: () => void;
}

export function ChatHeader({
  applicant,
  conversation,
  onBackMobile,
  showSearch,
  onToggleSearch,
  showDetails,
  onToggleDetails,
  onToggleRead,
  onToggleAssigned,
  onOpenPaymentDemo,
}: ChatHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleCopyTranscript = async () => {
    const text = conversation.messages
      .map((m) => `[${m.timestamp}] ${m.senderName}: ${m.text}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
    setMenuOpen(false);
  };

  return (
    <header className="h-16 px-3 sm:px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onBackMobile}
          aria-label="Back to conversations"
          className="min-[760px]:hidden inline-flex items-center justify-center h-11 w-11 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <Avatar
          src={applicant.avatarUrl}
          name={applicant.name}
          size="md"
          status={applicant.onlineStatus}
        />

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
              {applicant.name}
            </h2>
            <span className="hidden sm:inline text-xs text-slate-500 whitespace-nowrap">
              {applicant.onlineStatus}
            </span>
          </div>
          <p className="text-xs text-slate-500 truncate">
            {applicant.organization} · {applicant.applicationStatus}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleSearch}
          aria-label="Search messages in conversation"
          aria-pressed={showSearch}
          className={`inline-flex items-center justify-center h-10 w-10 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            showSearch
              ? 'bg-blue-50 text-blue-600'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Search className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleDetails}
          aria-label="Toggle applicant details"
          aria-pressed={showDetails}
          className={`inline-flex items-center justify-center h-10 w-10 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            showDetails
              ? 'bg-blue-50 text-blue-600'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Info className="h-4 w-4" />
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="More conversation actions"
            aria-expanded={menuOpen}
            className="inline-flex items-center justify-center h-10 w-10 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-30"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onToggleRead();
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
              >
                <MailOpen className="h-4 w-4 text-slate-500" />
                <span>
                  {conversation.unreadCount > 0 ? 'Mark as read' : 'Mark as unread'}
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onToggleAssigned();
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
              >
                <UserCheck className="h-4 w-4 text-slate-500" />
                <span>
                  {conversation.isAssigned ? 'Unassign conversation' : 'Assign to me'}
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenPaymentDemo();
                  setMenuOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
              >
                <CreditCard className="h-4 w-4 text-slate-500" />
                <span>Open Payment Demo</span>
              </button>

              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                role="menuitem"
                onClick={handleCopyTranscript}
                className="w-full px-3.5 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
              >
                <Check className="h-4 w-4 text-slate-500" />
                <span>{copiedNotice ? 'Transcript copied' : 'Copy transcript'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
