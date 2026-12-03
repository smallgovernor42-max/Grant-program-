import {CheckCircle2, Search, Send} from 'lucide-react';
import {useMemo, useState} from 'react';
import {INITIAL_INBOX_MESSAGES, type CustomerMessage} from '../data/luckyShrubData';

export function LuckyContactPage() {
  const [threads, setThreads] = useState<CustomerMessage[]>(INITIAL_INBOX_MESSAGES);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_INBOX_MESSAGES[0].id);
  const [inboxTab, setInboxTab] = useState<'All' | 'Messages' | 'Comments'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [replyText, setReplyText] = useState('');

  // Consultation & Order Help Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [preferredChannel, setPreferredChannel] =
    useState<CustomerMessage['channel']>('WhatsApp');
  const [topic, setTopic] = useState('Custom Glass Terrarium');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedConfirmation, setSubmittedConfirmation] = useState<string | null>(null);

  const filteredThreads = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return threads.filter((thread) => {
      if (inboxTab !== 'All' && thread.tab !== inboxTab) return false;
      if (!q) return true;
      return (
        thread.customerName.toLowerCase().includes(q) ||
        thread.preview.toLowerCase().includes(q) ||
        thread.channel.toLowerCase().includes(q)
      );
    });
  }, [threads, inboxTab, searchTerm]);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? filteredThreads[0] ?? threads[0];

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim() || !email.trim() || !inquiryMessage.trim()) {
      setFormError('Please fill in your name, email address, and inquiry message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    const newThread: CustomerMessage = {
      id: `msg-${Date.now()}`,
      customerName: fullName.trim(),
      channel: preferredChannel,
      tab: 'Messages',
      preview: `${topic}: ${inquiryMessage.trim()}`,
      timeAgo: 'Just now',
      tag: topic,
      replies: [
        {
          sender: 'customer',
          text: `[${topic}] ${inquiryMessage.trim()}`,
          time: 'Just now',
        },
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setInboxTab('All');
    setSubmittedConfirmation(
      `Inquiry sent for ${fullName.trim()} via ${preferredChannel}. Your conversation is now open in the inbox.`
    );
    setFullName('');
    setEmail('');
    setInquiryMessage('');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    const text = replyText.trim();
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === activeThread.id
          ? {
              ...thread,
              preview: text,
              timeAgo: 'Now',
              replies: [
                ...thread.replies,
                {sender: 'owner', text, time: 'Just now'},
              ],
            }
          : thread
      )
    );
    setReplyText('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-12 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <div className="flex items-center gap-2 text-xs text-[#4C5E56]">
          <span>Lucky Shrub Concierge</span>
          <span aria-hidden="true">·</span>
          <span>Messenger, Instagram &amp; WhatsApp</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#13201B]">
          Contact &amp; Centralized Customer Inbox
        </h1>
        <p className="text-sm sm:text-base text-[#4C5E56] leading-relaxed">
          Request a custom greenery consultation, check an existing studio order, or respond to
          customer messages across every connected channel.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Consultation & Order Help Form */}
        <form
          onSubmit={handleSubmitInquiry}
          noValidate
          className="lg:col-span-5 rounded-2xl border border-[#DCE4DF] bg-white p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#13201B]">
              Consultation &amp; Order Help
            </h2>
            <p className="text-xs text-[#4C5E56]">
              Studio response time: within 2 business hours (Tue–Sun).
            </p>
          </div>

          {submittedConfirmation && (
            <div
              role="status"
              className="rounded-xl border border-[#B5DFD2] bg-[#EEF6F3] p-3.5 flex items-start gap-2.5 text-xs text-[#1D3E33]"
            >
              <CheckCircle2 className="h-4 w-4 text-[#0E7C6B] shrink-0 mt-0.5" />
              <span>{submittedConfirmation}</span>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold text-[#13201B]">
              Full Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Elena Vance"
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#DCE4DF] bg-[#FAFBF9] text-sm text-[#13201B] focus:border-[#0E7C6B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="contact-email" className="block text-xs font-semibold text-[#13201B]">
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full h-10 px-3 rounded-lg border border-[#DCE4DF] bg-[#FAFBF9] text-sm text-[#13201B] focus:border-[#0E7C6B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="contact-channel"
                className="block text-xs font-semibold text-[#13201B]"
              >
                Preferred Reply Channel
              </label>
              <select
                id="contact-channel"
                value={preferredChannel}
                onChange={(e) => setPreferredChannel(e.target.value as CustomerMessage['channel'])}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-[#DCE4DF] bg-[#FAFBF9] text-sm text-[#13201B] focus:border-[#0E7C6B] focus:bg-white focus:outline-none"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Instagram">Instagram DM</option>
                <option value="Messenger">Facebook Messenger</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-topic" className="block text-xs font-semibold text-[#13201B]">
                Topic
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-[#DCE4DF] bg-[#FAFBF9] text-sm text-[#13201B] focus:border-[#0E7C6B] focus:bg-white focus:outline-none"
              >
                <option value="Custom Glass Terrarium">Custom Glass Terrarium</option>
                <option value="Studio Greenery Design">Studio Greenery Design</option>
                <option value="Existing Order Support">Existing Order Support</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-semibold text-[#13201B]">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={inquiryMessage}
              onChange={(e) => setInquiryMessage(e.target.value)}
              placeholder="Share room light exposure, planter dimensions, or your order question..."
              className="mt-1 w-full p-3 rounded-lg border border-[#DCE4DF] bg-[#FAFBF9] text-sm text-[#13201B] focus:border-[#0E7C6B] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-lg bg-[#0E7C6B] text-white text-sm font-semibold hover:bg-[#0B6355] transition-colors"
          >
            Send Studio Inquiry
          </button>
        </form>

        {/* Right Column: Centralized Customer Inbox */}
        <section
          aria-label="Centralized Customer Inbox"
          className="lg:col-span-7 rounded-2xl border border-[#DCE4DF] bg-white overflow-hidden"
        >
          <div className="p-5 border-b border-[#DCE4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#EFF4F1] rounded-lg self-start">
              {(['All', 'Messages', 'Comments'] as const).map((tab) => {
                const active = inboxTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setInboxTab(tab)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#13201B] shadow-xs font-semibold'
                        : 'text-[#4C5E56] hover:text-[#13201B]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7E75]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search threads..."
                aria-label="Search inbox threads"
                className="w-full h-9 pl-8 pr-3 rounded-lg border border-[#DCE4DF] bg-[#FAFBF9] text-xs text-[#13201B] focus:border-[#0E7C6B] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[430px]">
            {/* Thread List */}
            <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#EDF2EF] divide-y divide-[#EDF2EF] max-h-[430px] overflow-y-auto">
              {filteredThreads.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#6B7E75]">
                  No conversations match your filter.
                </div>
              ) : (
                filteredThreads.map((thread) => {
                  const selected = activeThread?.id === thread.id;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => setActiveThreadId(thread.id)}
                      className={`w-full text-left p-4 space-y-1 transition-colors ${
                        selected ? 'bg-[#EEF6F3]' : 'bg-white hover:bg-[#FAFBF9]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#13201B] truncate">
                          {thread.customerName}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-[#6B7E75] shrink-0">
                          {thread.timeAgo}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#4C5E56]">
                        <span>{thread.channel}</span>
                        {thread.tag && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#0E7C6B] font-medium">{thread.tag}</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-[#4C5E56] truncate">{thread.preview}</p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Active Thread Conversation */}
            <div className="md:col-span-7 flex flex-col justify-between bg-[#FAFBF9]">
              {activeThread ? (
                <>
                  <div className="p-4 bg-white border-b border-[#EDF2EF] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#13201B]">
                        {activeThread.customerName}
                      </p>
                      <p className="text-xs text-[#4C5E56]">
                        {activeThread.channel} · {activeThread.tab}
                        {activeThread.tag ? ` · ${activeThread.tag}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[300px]">
                    {activeThread.replies.map((entry, idx) => (
                      <div
                        key={idx}
                        className={`flex flex-col ${
                          entry.sender === 'owner' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                            entry.sender === 'owner'
                              ? 'bg-[#0E7C6B] text-white'
                              : 'bg-white border border-[#DCE4DF] text-[#13201B]'
                          }`}
                        >
                          {entry.text}
                        </div>
                        <span className="mt-1 text-[11px] text-[#6B7E75]">{entry.time}</span>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleSendReply}
                    className="p-3 bg-white border-t border-[#EDF2EF] flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Reply to ${activeThread.customerName}...`}
                      aria-label={`Reply to ${activeThread.customerName}`}
                      className="flex-1 h-10 px-3 rounded-lg border border-[#DCE4DF] bg-[#FAFBF9] text-xs text-[#13201B] focus:border-[#0E7C6B] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim()}
                      className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355] disabled:opacity-45"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Send</span>
                    </button>
                  </form>
                </>
              ) : (
                <div className="p-8 text-center text-xs text-[#6B7E75]">
                  Select a customer conversation to view details.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
