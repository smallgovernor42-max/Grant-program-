import {ArrowRight, Check, TrendingDown, TrendingUp} from 'lucide-react';
import {useState} from 'react';
import {BotanicalVisual, LuckyShrubSeal} from '../components/BotanicalVisual';
import {
  CATALOG_ITEMS,
  INITIAL_INBOX_MESSAGES,
  INITIAL_SCHEDULE,
  INSIGHTS_VISIT_SERIES,
  SCREENSHOT_SHOWCASE,
  type LuckyPageId,
  type ProductItem,
  type ScreenshotShowcaseItem,
} from '../data/luckyShrubData';

interface LuckyHomePageProps {
  onNavigate: (page: LuckyPageId) => void;
  onAddToBag: (product: ProductItem) => void;
}

function ShowcasePreviewCanvas({
  activeTab,
  onNavigate,
}: {
  activeTab: ScreenshotShowcaseItem['id'];
  onNavigate: (page: LuckyPageId) => void;
}) {
  if (activeTab === 'profile') {
    return (
      <div className="space-y-4">
        <div className="rounded-xl overflow-hidden border border-[#DCE4DF] bg-white">
          <div className="h-24 bg-gradient-to-r from-[#DCECE5] via-[#E9F3EE] to-[#D6E7E0] relative px-4 flex items-end pb-3">
            <div className="flex items-center gap-3">
              <LuckyShrubSeal size={52} />
              <div>
                <p className="font-display text-lg font-bold text-[#13201B]">Lucky Shrub</p>
                <p className="text-xs text-[#4C5E56]">Facebook · Instagram · WhatsApp</p>
              </div>
            </div>
          </div>
          <div className="p-4 grid grid-cols-2 gap-4 border-b border-[#EDF2EF]">
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-[#13201B]">320</p>
              <p className="text-xs text-[#4C5E56]">Facebook followers</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold tabular-nums text-[#13201B]">500</p>
              <p className="text-xs text-[#4C5E56]">Instagram followers</p>
            </div>
          </div>
          <div className="p-4 space-y-2.5 bg-[#FAFBF9]">
            <div className="flex items-center justify-between text-xs text-[#4C5E56]">
              <span className="font-semibold text-[#13201B]">Latest Studio Post</span>
              <span>Jan 17 · Public</span>
            </div>
            <p className="text-sm text-[#13201B] leading-relaxed">
              Make a low-maintenance garden in a glass with these plants that thrive inside.
            </p>
            <div className="pt-1 flex items-center justify-between">
              <span className="text-xs text-[#0E7C6B] font-medium">
                Fittonia · Cushion Moss · Charcoal Layer
              </span>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="text-xs font-semibold text-[#0E7C6B] hover:underline whitespace-nowrap"
              >
                Shop Kit →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'planner') {
    return (
      <div className="rounded-xl border border-[#DCE4DF] bg-white p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-[#13201B]">Planner — September</p>
            <p className="text-xs text-[#4C5E56]">Weekly publishing calendar</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('hub')}
            className="px-3 py-1.5 rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355] whitespace-nowrap"
          >
            Open Planner
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs py-2 border-y border-[#EDF2EF]">
          {[
            {d: 'S', n: '7'},
            {d: 'M', n: '8'},
            {d: 'T', n: '9'},
            {d: 'W', n: '10', active: true},
            {d: 'T', n: '11'},
            {d: 'F', n: '12'},
            {d: 'S', n: '13'},
          ].map((slot) => (
            <div key={slot.n} className="space-y-1">
              <p className="text-[#6B7E75]">{slot.d}</p>
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full font-mono tabular-nums font-semibold ${
                  slot.active ? 'bg-[#0E7C6B] text-white' : 'text-[#13201B]'
                }`}
              >
                {slot.n}
              </span>
            </div>
          ))}
        </div>

        <ul className="divide-y divide-[#EDF2EF]">
          {INITIAL_SCHEDULE.map((item) => (
            <li key={item.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#13201B] truncate">{item.title}</p>
                <p className="text-xs text-[#4C5E56]">
                  {item.channel} · {item.scheduledAt}
                </p>
              </div>
              <span className="text-xs font-medium text-[#0E7C6B] shrink-0">{item.status}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (activeTab === 'ads') {
    return (
      <div className="rounded-xl border border-[#DCE4DF] bg-white p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-[#13201B]">Ads Summary</p>
            <p className="text-xs text-[#4C5E56]">You spent $139.76 on 1 ad in the last 14 days.</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('hub')}
            className="px-3 py-1.5 rounded-lg border border-[#DCE4DF] text-xs font-semibold text-[#13201B] hover:bg-[#F2F6F4] whitespace-nowrap"
          >
            View Ads
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            {label: 'Views', value: '12.4k', delta: '93.4%', up: true},
            {label: 'Reach', value: '9.0k', delta: '92.7%', up: true},
            {label: 'Post engagement', value: '502', delta: '11.6%', up: false},
            {label: 'Link clicks', value: '757', delta: '67.7%', up: true},
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-lg bg-[#FAFBF9] border border-[#EDF2EF] p-3">
              <p className="text-xs text-[#4C5E56]">{kpi.label}</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#13201B]">
                {kpi.value}
              </p>
              <p
                className={`mt-0.5 inline-flex items-center gap-1 text-xs font-medium tabular-nums ${
                  kpi.up ? 'text-[#0E7C6B]' : 'text-[#B93829]'
                }`}
              >
                {kpi.up ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                <span>{kpi.delta}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[#EDF2EF] flex items-center justify-between text-xs">
          <span className="text-[#13201B] font-medium">
            Nov 15 · Boosted Instagram media (Completed)
          </span>
          <span className="font-mono tabular-nums text-[#4C5E56]">464 clicks</span>
        </div>
      </div>
    );
  }

  if (activeTab === 'inbox') {
    return (
      <div className="rounded-xl border border-[#DCE4DF] bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-[#13201B]">Centralized Inbox</p>
            <p className="text-xs text-[#4C5E56]">Messages &amp; comments across channels</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-3 py-1.5 rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355] whitespace-nowrap"
          >
            Reply in Inbox
          </button>
        </div>

        <ul className="divide-y divide-[#EDF2EF]">
          {INITIAL_INBOX_MESSAGES.slice(0, 4).map((msg) => (
            <li key={msg.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#13201B]">{msg.customerName}</span>
                  <span className="text-[#6B7E75]">· {msg.channel}</span>
                  {msg.tag && <span className="text-[#0E7C6B] font-medium">· {msg.tag}</span>}
                </div>
                <p className="text-xs text-[#4C5E56] truncate mt-0.5">{msg.preview}</p>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#6B7E75] shrink-0">
                {msg.timeAgo}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const maxVal = 60;
  const primaryPoints = INSIGHTS_VISIT_SERIES.map((pt, idx) => {
    const x = 12 + (idx * 276) / (INSIGHTS_VISIT_SERIES.length - 1);
    const y = 96 - (pt.primary / maxVal) * 78;
    return `${x},${y}`;
  }).join(' ');
  const baselinePoints = INSIGHTS_VISIT_SERIES.map((pt, idx) => {
    const x = 12 + (idx * 276) / (INSIGHTS_VISIT_SERIES.length - 1);
    const y = 96 - (pt.baseline / maxVal) * 78;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="rounded-xl border border-[#DCE4DF] bg-white p-4 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs text-[#4C5E56]">Facebook Page visits · Aug 9 – Sept 21</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-[#13201B]">5.5K</span>
            <span className="text-xs font-semibold text-[#0E7C6B] tabular-nums">+19.9%</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('hub')}
          className="px-3 py-1.5 rounded-lg border border-[#DCE4DF] text-xs font-semibold text-[#13201B] hover:bg-[#F2F6F4] whitespace-nowrap"
        >
          Full Insights
        </button>
      </div>

      <svg viewBox="0 0 300 112" className="w-full h-28" aria-label="Facebook Page visits trend chart">
        <line x1="12" y1="22" x2="288" y2="22" stroke="#EDF2EF" strokeWidth="1" />
        <line x1="12" y1="58" x2="288" y2="58" stroke="#EDF2EF" strokeWidth="1" />
        <line x1="12" y1="96" x2="288" y2="96" stroke="#DCE4DF" strokeWidth="1" />
        <polyline
          fill="none"
          stroke="#9BB8AE"
          strokeWidth="2"
          strokeDasharray="3 3"
          points={baselinePoints}
        />
        <polyline fill="none" stroke="#0E7C6B" strokeWidth="2.5" points={primaryPoints} />
      </svg>

      <div className="flex items-center justify-between text-xs text-[#6B7E75]">
        <span>Aug 9</span>
        <span>Top post: 3.2K views</span>
        <span>Sept 21</span>
      </div>
    </div>
  );
}

export function LuckyHomePage({onNavigate, onAddToBag}: LuckyHomePageProps) {
  const [activeShowcaseId, setActiveShowcaseId] =
    useState<ScreenshotShowcaseItem['id']>('profile');
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const activeShowcase =
    SCREENSHOT_SHOWCASE.find((item) => item.id === activeShowcaseId) ?? SCREENSHOT_SHOWCASE[0];

  const featuredProducts = CATALOG_ITEMS.slice(0, 3);

  const handleQuickAdd = (product: ProductItem) => {
    onAddToBag(product);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1200);
  };

  return (
    <div className="space-y-16">
      {/* Section 1: Storefront Hero + Full-Width Proof Strip */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-xs text-[#4C5E56] font-medium">
                <span>Botanical Studio</span>
                <span aria-hidden="true">·</span>
                <span>Tucson &amp; Local Delivery</span>
                <span aria-hidden="true">·</span>
                <span>Connected Social Storefront</span>
              </div>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.35rem)] font-bold tracking-tight leading-[1.08] text-[#13201B] text-balance max-w-xl">
                Indoor glass gardens &amp; connected storefront care
              </h1>

              <p className="text-base text-[#4C5E56] leading-relaxed max-w-xl">
                Make a low-maintenance garden in a glass with plants that thrive inside—backed by
                one unified place to plan seasonal drops, track ad performance, and answer
                customer messages across Facebook, Instagram, and WhatsApp.
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E7C6B] text-white text-sm font-semibold hover:bg-[#0B6355] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Explore Shop &amp; Services</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('hub')}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border border-[#DCE4DF] bg-white text-sm font-semibold text-[#13201B] hover:bg-[#F2F6F4] transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Open Marketing Hub</span>
                </button>
              </div>

              <div className="pt-4 border-t border-[#EDF2EF] flex items-center gap-3">
                <LuckyShrubSeal size={36} />
                <p className="text-xs text-[#4C5E56]">
                  <strong className="text-[#13201B]">820 combined followers</strong> across Facebook
                  (320) &amp; Instagram (500) · Direct WhatsApp inquiry routing
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#DCE4DF] bg-[#F2F6F4] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white/80 border border-[#DCE4DF] rounded-lg">
              {SCREENSHOT_SHOWCASE.map((tab) => {
                const active = tab.id === activeShowcaseId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveShowcaseId(tab.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#0E7C6B] text-white'
                        : 'text-[#4C5E56] hover:text-[#13201B] hover:bg-[#FAFBF9]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <ShowcasePreviewCanvas activeTab={activeShowcase.id} onNavigate={onNavigate} />

            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[#13201B]">
                {activeShowcase.headline}
              </h2>
              <p className="text-xs text-[#4C5E56] leading-relaxed">{activeShowcase.caption}</p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantitative Proof Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#DCE4DF] py-6">
          {[
            {
              metric: '12.4k',
              label: 'Ad Views',
              context: '+93.4% in last 14 days',
            },
            {
              metric: '9.0k',
              label: 'Unique Reach',
              context: '+92.7% across FB & IG',
            },
            {
              metric: '757',
              label: 'Link Clicks',
              context: '+67.7% from $139.76 spend',
            },
            {
              metric: '5.5K',
              label: 'Page Visits',
              context: '+19.9% (Aug 9 – Sept 21)',
            },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="text-xs font-medium text-[#4C5E56]">{stat.label}</p>
              <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#13201B]">
                {stat.metric}
              </p>
              <p className="text-xs text-[#0E7C6B] font-medium tabular-nums">{stat.context}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Featured Botanical Collection (3-Column Grid) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#13201B]">
              Featured Indoor Gardens &amp; Rare Stock
            </h2>
            <p className="text-sm text-[#4C5E56]">
              Prepared in our studio glasshouse with detailed light and watering guides included.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="text-sm font-semibold text-[#0E7C6B] hover:underline whitespace-nowrap self-start sm:self-auto"
          >
            View All 6 Offerings →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProducts.map((product) => {
            const added = recentlyAddedId === product.id;
            return (
              <article
                key={product.id}
                className="rounded-2xl border border-[#DCE4DF] bg-white p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform duration-150"
              >
                <div className="space-y-4">
                  <BotanicalVisual kind={product.visualKind} />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#6B7E75]">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0E7C6B] font-medium">{product.availability}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#13201B]">{product.name}</h3>
                    <p className="text-sm text-[#4C5E56] leading-relaxed line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EDF2EF] flex items-center justify-between gap-3">
                  <span className="font-mono text-base font-bold tabular-nums text-[#13201B]">
                    ${product.price.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product)}
                    className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      added
                        ? 'bg-[#EEF6F3] text-[#0E7C6B] border border-[#B5DFD2]'
                        : 'bg-[#0E7C6B] text-white hover:bg-[#0B6355]'
                    }`}
                  >
                    {added ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Added</span>
                      </>
                    ) : (
                      <span>Add to Bag</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Studio Process & Direct Conversation CTA */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-[#DCE4DF] bg-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#13201B] text-balance">
              Direct botanical guidance before and after delivery
            </h2>
            <p className="text-sm sm:text-base text-[#4C5E56] leading-relaxed max-w-2xl">
              Need window-light sizing for a cafe wall planter or care advice on your terrarium?
              Reach our studio directly through one centralized inbox covering WhatsApp, Instagram,
              and Facebook Messenger.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E7C6B] text-white text-sm font-semibold hover:bg-[#0B6355] transition-colors whitespace-nowrap"
            >
              Book a Consultation
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#DCE4DF] text-sm font-semibold text-[#13201B] hover:bg-[#F2F6F4] transition-colors whitespace-nowrap"
            >
              Open Customer Inbox
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
