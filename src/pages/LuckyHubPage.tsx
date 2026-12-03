import {Calendar, Plus, Trash2, TrendingDown, TrendingUp} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  INITIAL_SCHEDULE,
  INSIGHTS_VISIT_SERIES,
  TOP_CONTENT_VIEWS,
  type ScheduledPost,
} from '../data/luckyShrubData';

const WEEKLY_DAYS = [
  {day: 'S', num: '7', label: 'Sun 7'},
  {day: 'M', num: '8', label: 'Mon 8'},
  {day: 'T', num: '9', label: 'Tue 9'},
  {day: 'W', num: '10', label: 'Wed 10'},
  {day: 'T', num: '11', label: 'Thu 11'},
  {day: 'F', num: '12', label: 'Fri 12'},
  {day: 'S', num: '13', label: 'Sat 13'},
];

export function LuckyHubPage() {
  const [schedule, setSchedule] = useState<ScheduledPost[]>(INITIAL_SCHEDULE);
  const [selectedDay, setSelectedDay] = useState<string>('All');
  const [showComposer, setShowComposer] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newChannel, setNewChannel] = useState<ScheduledPost['channel']>('Instagram');
  const [newDateNum, setNewDateNum] = useState('11');
  const [newNote, setNewNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [boostedAds, setBoostedAds] = useState<Record<string, boolean>>({});
  const [activePointIndex, setActivePointIndex] = useState<number>(INSIGHTS_VISIT_SERIES.length - 1);

  const filteredPosts = useMemo(() => {
    if (selectedDay === 'All') return schedule;
    return schedule.filter((item) => item.dateNum === selectedDay);
  }, [schedule, selectedDay]);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newTitle.trim()) {
      setFormError('Enter a post headline before adding it to the September planner.');
      return;
    }
    const dayObj = WEEKLY_DAYS.find((d) => d.num === newDateNum) ?? WEEKLY_DAYS[4];
    const dayName = dayObj.label.split(' ')[0];
    const created: ScheduledPost = {
      id: `post-${Date.now()}`,
      dayLabel: dayName,
      dateNum: newDateNum,
      channel: newChannel,
      title: newTitle.trim(),
      scheduledAt: `Sept ${newDateNum} · 5:14 PM`,
      status: 'Scheduled',
      note: newNote.trim() || 'Scheduled from Lucky Shrub Marketing Hub.',
    };
    setSchedule((prev) => [created, ...prev]);
    setSelectedDay('All');
    setNewTitle('');
    setNewNote('');
    setShowComposer(false);
  };

  const handleTogglePublish = (id: string) => {
    setSchedule((prev) =>
      prev.map((item) =>
        item.id === id
          ? {...item, status: item.status === 'Published' ? 'Scheduled' : 'Published'}
          : item
      )
    );
  };

  const handleDeletePost = (id: string) => {
    setSchedule((prev) => prev.filter((item) => item.id !== id));
  };

  const activePoint = INSIGHTS_VISIT_SERIES[activePointIndex] ?? INSIGHTS_VISIT_SERIES[0];
  const chartMax = 60;
  const primaryPolyline = INSIGHTS_VISIT_SERIES.map((pt, idx) => {
    const x = 24 + (idx * 552) / (INSIGHTS_VISIT_SERIES.length - 1);
    const y = 160 - (pt.primary / chartMax) * 130;
    return `${x},${y}`;
  }).join(' ');
  const baselinePolyline = INSIGHTS_VISIT_SERIES.map((pt, idx) => {
    const x = 24 + (idx * 552) / (INSIGHTS_VISIT_SERIES.length - 1);
    const y = 160 - (pt.baseline / chartMax) * 130;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-12 space-y-12">
      {/* Header */}
      <div className="space-y-2 max-w-2xl">
        <div className="flex items-center gap-2 text-xs text-[#4C5E56]">
          <span>Lucky Shrub Marketing Hub</span>
          <span aria-hidden="true">·</span>
          <span>Facebook, Instagram &amp; WhatsApp</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#13201B]">
          Content Planner, Ads &amp; Audience Insights
        </h1>
        <p className="text-sm sm:text-base text-[#4C5E56] leading-relaxed">
          Schedule seasonal plant launches, review 14-day ad campaign reach, and track page visit
          momentum from one workspace.
        </p>
      </div>

      {/* 01. September Content Planner */}
      <section className="rounded-2xl border border-[#DCE4DF] bg-white p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#13201B]">
              01. September Content Planner
            </h2>
            <p className="text-xs text-[#4C5E56]">
              Filter by day or schedule a new campaign post across Facebook, Instagram, or WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowComposer((prev) => !prev)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355] whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>{showComposer ? 'Close Form' : 'Schedule Post'}</span>
          </button>
        </div>

        {/* Week Selector Strip */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#EDF2EF]">
          <button
            type="button"
            onClick={() => setSelectedDay('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              selectedDay === 'All'
                ? 'bg-[#0E7C6B] text-white'
                : 'bg-[#FAFBF9] border border-[#DCE4DF] text-[#4C5E56] hover:text-[#13201B]'
            }`}
          >
            All Days ({schedule.length})
          </button>
          {WEEKLY_DAYS.map((slot) => {
            const count = schedule.filter((p) => p.dateNum === slot.num).length;
            const active = selectedDay === slot.num;
            return (
              <button
                key={slot.num}
                type="button"
                onClick={() => setSelectedDay(slot.num)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0E7C6B] text-white font-semibold'
                    : 'bg-[#FAFBF9] border border-[#DCE4DF] text-[#4C5E56] hover:text-[#13201B]'
                }`}
              >
                {slot.label}
                {count > 0 ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        {/* Inline Schedule Composer */}
        {showComposer && (
          <form
            onSubmit={handleCreatePost}
            className="rounded-xl bg-[#FAFBF9] border border-[#DCE4DF] p-4 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2">
                <label htmlFor="post-title" className="block text-xs font-semibold text-[#13201B]">
                  Post Headline
                </label>
                <input
                  id="post-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Weekend workshop: building glass terrariums"
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-[#DCE4DF] bg-white text-sm text-[#13201B] focus:border-[#0E7C6B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="post-channel" className="block text-xs font-semibold text-[#13201B]">
                  Channel
                </label>
                <select
                  id="post-channel"
                  value={newChannel}
                  onChange={(e) => setNewChannel(e.target.value as ScheduledPost['channel'])}
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-[#DCE4DF] bg-white text-sm text-[#13201B] focus:border-[#0E7C6B] focus:outline-none"
                >
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="WhatsApp">WhatsApp</option>
                </select>
              </div>

              <div>
                <label htmlFor="post-day" className="block text-xs font-semibold text-[#13201B]">
                  September Day
                </label>
                <select
                  id="post-day"
                  value={newDateNum}
                  onChange={(e) => setNewDateNum(e.target.value)}
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-[#DCE4DF] bg-white text-sm text-[#13201B] focus:border-[#0E7C6B] focus:outline-none"
                >
                  {WEEKLY_DAYS.map((d) => (
                    <option key={d.num} value={d.num}>
                      Sept {d.num} ({d.label.split(' ')[0]})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="post-note" className="block text-xs font-semibold text-[#13201B]">
                Caption / Production Note
              </label>
              <input
                id="post-note"
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Optional care notes, product link, or reel shot list..."
                className="mt-1 w-full h-10 px-3 rounded-lg border border-[#DCE4DF] bg-white text-sm text-[#13201B] focus:border-[#0E7C6B] focus:outline-none"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="px-4 py-2 rounded-lg border border-[#DCE4DF] bg-white text-xs font-semibold text-[#4C5E56]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355]"
              >
                Add to Weekly Planner
              </button>
            </div>
          </form>
        )}

        {/* Scheduled Post List */}
        {filteredPosts.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Calendar className="h-6 w-6 text-[#6B7E75] mx-auto" />
            <p className="text-sm font-semibold text-[#13201B]">
              No posts scheduled for Sept {selectedDay}
            </p>
            <button
              type="button"
              onClick={() => {
                setNewDateNum(selectedDay === 'All' ? '11' : selectedDay);
                setShowComposer(true);
              }}
              className="text-xs font-semibold text-[#0E7C6B] hover:underline"
            >
              Tap to Create for Sept {selectedDay}
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-[#EDF2EF]">
            {filteredPosts.map((post) => (
              <li
                key={post.id}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-12 shrink-0 text-center rounded-lg bg-[#FAFBF9] border border-[#EDF2EF] py-1.5">
                    <p className="font-mono text-base font-bold tabular-nums text-[#13201B]">
                      {post.dateNum}
                    </p>
                    <p className="text-[11px] text-[#6B7E75]">{post.dayLabel}</p>
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7E75]">
                      <span className="font-semibold text-[#13201B]">{post.channel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{post.scheduledAt}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          post.status === 'Published'
                            ? 'text-[#0E7C6B] font-semibold'
                            : 'text-[#4C5E56] font-medium'
                        }
                      >
                        {post.status}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#13201B]">{post.title}</p>
                    <p className="text-xs text-[#4C5E56]">{post.note}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(post.id)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#DCE4DF] text-xs font-semibold text-[#13201B] hover:bg-[#F2F6F4] whitespace-nowrap"
                  >
                    {post.status === 'Published' ? 'Mark Scheduled' : 'Mark Published'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePost(post.id)}
                    aria-label={`Remove ${post.title}`}
                    className="h-9 w-9 rounded-lg flex items-center justify-center text-[#6B7E75] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 02. Ad Campaign Summary ($139.76 / 14 Days) */}
      <section className="rounded-2xl border border-[#DCE4DF] bg-white p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#13201B]">
              02. Ads &amp; Growth Summary
            </h2>
            <p className="text-xs text-[#4C5E56]">
              You spent <strong className="font-mono tabular-nums text-[#13201B]">$139.76</strong>{' '}
              on 1 ad in the last 14 days.
            </p>
          </div>
          <span className="text-xs font-medium text-[#0E7C6B]">14-Day Attribution Window</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {label: 'Views', value: '12.4k', delta: '93.4%', up: true},
            {label: 'Reach', value: '9.0k', delta: '92.7%', up: true},
            {label: 'Post engagement', value: '502', delta: '11.6%', up: false},
            {label: 'Link clicks', value: '757', delta: '67.7%', up: true},
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-[#EDF2EF] bg-[#FAFBF9] p-4 space-y-1"
            >
              <p className="text-xs text-[#4C5E56]">{metric.label}</p>
              <p className="font-mono text-2xl font-bold tabular-nums text-[#13201B]">
                {metric.value}
              </p>
              <p
                className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                  metric.up ? 'text-[#0E7C6B]' : 'text-[#B93829]'
                }`}
              >
                {metric.up ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                <span>{metric.delta}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-2 border-t border-[#EDF2EF]">
          <h3 className="text-sm font-bold text-[#13201B]">Recent Ad Activity</h3>
          <div className="divide-y divide-[#EDF2EF]">
            {[
              {
                id: 'ad-nov-15',
                date: 'Nov 15',
                title: 'Boosted Instagram media',
                clicks: '464',
              },
              {
                id: 'ad-nov-5',
                date: 'Nov 5',
                title: 'Boosted Indoor Glass Terrarium Reel',
                clicks: '2,636',
              },
            ].map((ad) => {
              const queued = Boolean(boostedAds[ad.id]);
              return (
                <div
                  key={ad.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs text-[#6B7E75]">
                      {ad.date} · {queued ? 'Boost Queued' : 'Completed'}
                    </p>
                    <p className="text-sm font-semibold text-[#13201B]">{ad.title}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-mono tabular-nums text-[#4C5E56]">
                      Link clicks: <strong className="text-[#13201B]">{ad.clicks}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setBoostedAds((prev) => ({...prev, [ad.id]: !prev[ad.id]}))
                      }
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                        queued
                          ? 'bg-[#EEF6F3] text-[#0E7C6B] border border-[#B5DFD2]'
                          : 'bg-[#0E7C6B] text-white hover:bg-[#0B6355]'
                      }`}
                    >
                      {queued ? 'Boost Queued' : 'Boost Again'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03. Audience Insights & Top Content by Views */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE4DF] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#13201B]">
                03. Facebook Page Visits
              </h2>
              <p className="text-xs text-[#4C5E56]">Aug 9 – Sept 21 compared to prior period</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-2xl font-bold tabular-nums text-[#13201B]">5.5K</p>
              <p className="text-xs font-semibold text-[#0E7C6B] tabular-nums">+19.9% growth</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#FAFBF9] border border-[#EDF2EF] p-4 space-y-3">
            <svg viewBox="0 0 600 185" className="w-full h-48" aria-label="Audience visits trend chart">
              <line x1="24" y1="30" x2="576" y2="30" stroke="#E7ECE9" strokeWidth="1" />
              <line x1="24" y1="95" x2="576" y2="95" stroke="#E7ECE9" strokeWidth="1" />
              <line x1="24" y1="160" x2="576" y2="160" stroke="#DCE4DF" strokeWidth="1" />
              <polyline
                fill="none"
                stroke="#9DB8AE"
                strokeWidth="2"
                strokeDasharray="4 4"
                points={baselinePolyline}
              />
              <polyline fill="none" stroke="#0E7C6B" strokeWidth="3" points={primaryPolyline} />
              {INSIGHTS_VISIT_SERIES.map((pt, idx) => {
                const x = 24 + (idx * 552) / (INSIGHTS_VISIT_SERIES.length - 1);
                const y = 160 - (pt.primary / chartMax) * 130;
                const active = idx === activePointIndex;
                return (
                  <g key={pt.label}>
                    <circle
                      cx={x}
                      cy={y}
                      r={active ? 6 : 4}
                      fill={active ? '#0E7C6B' : '#FFFFFF'}
                      stroke="#0E7C6B"
                      strokeWidth="2"
                      className="cursor-pointer"
                      onClick={() => setActivePointIndex(idx)}
                    />
                  </g>
                );
              })}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C5E56]">
              <span>
                Selected date: <strong className="text-[#13201B]">{activePoint.label}</strong> ·{' '}
                <span className="font-mono tabular-nums text-[#0E7C6B] font-semibold">
                  {activePoint.primary * 10} visits
                </span>{' '}
                vs {activePoint.baseline * 10} prior
              </span>
              <span className="text-[#6B7E75]">Click any point to inspect daily visits</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#DCE4DF] bg-white p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#13201B]">Top Content by Views</h2>
            <p className="text-xs text-[#4C5E56]">Recent reels, posts, and studio stories</p>
          </div>

          <ul className="divide-y divide-[#EDF2EF]">
            {TOP_CONTENT_VIEWS.map((item, idx) => (
              <li key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[#6B7E75]">
                    0{idx + 1}. {item.channel}
                  </p>
                  <p className="text-sm font-semibold text-[#13201B] truncate">{item.title}</p>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums text-[#0E7C6B] shrink-0">
                  {item.views}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
