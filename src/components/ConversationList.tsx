import {Menu, Search, X} from 'lucide-react';
import type {Applicant} from '../types/applicant';
import type {Conversation, ConversationFilter} from '../types/chat';
import {ConversationItem} from './ConversationItem';

interface ConversationListProps {
  conversations: Conversation[];
  applicantsById: Record<string, Applicant>;
  activeConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  filter: ConversationFilter;
  onChangeFilter: (filter: ConversationFilter) => void;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  onOpenMobileNav: () => void;
}

const FILTER_TABS: {id: ConversationFilter; label: string}[] = [
  {id: 'all', label: 'All'},
  {id: 'unread', label: 'Unread'},
  {id: 'assigned', label: 'Assigned'},
];

export function ConversationList({
  conversations,
  applicantsById,
  activeConversationId,
  onSelectConversation,
  filter,
  onChangeFilter,
  searchQuery,
  onChangeSearchQuery,
  onOpenMobileNav,
}: ConversationListProps) {
  const unreadTotal = conversations.reduce((acc, c) => acc + (c.unreadCount > 0 ? 1 : 0), 0);

  return (
    <section
      aria-label="Conversations"
      className="flex flex-col h-full bg-white border-r border-slate-200 w-full min-[760px]:w-[300px] lg:w-[320px] shrink-0"
    >
      {/* Header */}
      <div className="px-4 h-16 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="min-[760px]:hidden inline-flex items-center justify-center h-11 w-11 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 leading-tight truncate">
              Inbox
            </h1>
            <p className="text-xs text-slate-500 tabular-nums">
              {conversations.length} threads · {unreadTotal} unread
            </p>
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="p-3 space-y-2.5 border-b border-slate-200/80 shrink-0">
        <div
          role="tablist"
          aria-label="Filter conversations"
          className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilter(tab.id)}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            aria-label="Search conversations"
            className="w-full h-10 pl-9 pr-8 rounded-lg border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearchQuery('')}
              aria-label="Clear conversation search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto gc-scroll p-2 space-y-1">
        {conversations.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No matching conversations
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try another search term or switch back to All threads.
            </p>
            {(filter !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  onChangeFilter('all');
                  onChangeSearchQuery('');
                }}
                className="mt-3 inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          conversations.map((conv) => {
            const applicant = applicantsById[conv.applicantId];
            if (!applicant) return null;
            return (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                applicant={applicant}
                isActive={conv.id === activeConversationId}
                onSelect={onSelectConversation}
              />
            );
          })
        )}
      </div>
    </section>
  );
}
