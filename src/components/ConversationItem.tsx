import type {Applicant} from '../types/applicant';
import type {Conversation} from '../types/chat';
import {Avatar} from './Avatar';

interface ConversationItemProps {
  conversation: Conversation;
  applicant: Applicant;
  isActive: boolean;
  onSelect: (conversationId: string) => void;
}

export function ConversationItem({
  conversation,
  applicant,
  isActive,
  onSelect,
}: ConversationItemProps) {
  const hasUnread = conversation.unreadCount > 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(conversation.id)}
      aria-current={isActive ? 'true' : undefined}
      className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
        isActive
          ? 'bg-blue-50/85 border-blue-200'
          : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200/70'
      }`}
    >
      <div className="flex items-start gap-3">
        <Avatar
          src={applicant.avatarUrl}
          name={applicant.name}
          size="md"
          status={applicant.onlineStatus}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={`text-sm truncate ${
                hasUnread || isActive
                  ? 'font-semibold text-slate-900'
                  : 'font-medium text-slate-800'
              }`}
            >
              {applicant.name}
            </span>
            <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
              {conversation.lastTimestamp}
            </span>
          </div>

          <p
            className={`mt-0.5 text-xs truncate ${
              hasUnread ? 'font-medium text-slate-800' : 'text-slate-500'
            }`}
          >
            {conversation.lastMessagePreview}
          </p>

          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 truncate">
              {applicant.label}
              <span aria-hidden="true"> · </span>
              {applicant.stage}
            </span>

            {hasUnread && (
              <span
                aria-label={`${conversation.unreadCount} unread`}
                className="tabular-nums inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-md bg-blue-600 text-white text-[11px] font-semibold shrink-0"
              >
                {conversation.unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
