import {useState} from 'react';
import {Menu, MessageSquare, Search} from 'lucide-react';
import {Avatar} from '../components/Avatar';
import type {Applicant} from '../types/applicant';

interface ContactsProps {
  applicants: Applicant[];
  onOpenConversation: (applicantId: string) => void;
  onOpenMobileNav: () => void;
}

export function Contacts({
  applicants,
  onOpenConversation,
  onOpenMobileNav,
}: ContactsProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const statuses = ['All', 'Action Needed', 'In Progress', 'Under Review', 'Approved (Demo)'];

  const filtered = applicants.filter((app) => {
    if (statusFilter !== 'All' && app.applicationStatus !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      app.name.toLowerCase().includes(q) ||
      app.organization.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.location.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-y-auto gc-scroll">
      <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="min-[760px]:hidden inline-flex items-center justify-center h-11 w-11 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">Contacts</h1>
            <p className="text-xs text-slate-500 tabular-nums">
              {applicants.length} demo grant applicants
            </p>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search applicants or organizations..."
              aria-label="Search contacts"
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {statuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-700">No contacts match your filter</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('All');
                }}
                className="mt-3 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">Stage & Status</th>
                  <th className="py-3 px-4 text-right">Requested</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={app.avatarUrl}
                          name={app.name}
                          size="sm"
                          status={app.onlineStatus}
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{app.name}</p>
                          <p className="text-xs text-slate-500">{app.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800 font-medium">{app.organization}</p>
                      <p className="text-xs text-slate-500">{app.location}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-800 font-medium">{app.applicationStatus}</p>
                      <p className="text-xs text-slate-500">
                        Stage: {app.stage} · {app.label}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                      {app.requestedAmount}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenConversation(app.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Message</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
