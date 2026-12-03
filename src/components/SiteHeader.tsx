import {Menu, ShoppingBag, X} from 'lucide-react';
import {useState} from 'react';
import type {LuckyPageId} from '../data/luckyShrubData';

interface SiteHeaderProps {
  activePage: LuckyPageId;
  onSelectPage: (page: LuckyPageId) => void;
  bagCount: number;
  onOpenBag: () => void;
}

const NAV_LINKS: Array<{id: LuckyPageId; label: string}> = [
  {id: 'home', label: 'Home'},
  {id: 'shop', label: 'Shop & Services'},
  {id: 'hub', label: 'Marketing Hub'},
  {id: 'contact', label: 'Contact'},
];

export function SiteHeader({
  activePage,
  onSelectPage,
  bagCount,
  onOpenBag,
}: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: LuckyPageId) => {
    onSelectPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFBF9]/95 backdrop-blur-sm border-b border-[#DCE4DF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl font-bold tracking-tight text-[#0E7C6B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C6B]"
        >
          Lucky Shrub
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C6B] ${
                  active
                    ? 'text-[#13201B] border-[#0E7C6B] font-semibold'
                    : 'text-[#4C5E56] border-transparent hover:text-[#13201B] hover:border-[#B6CBC1]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-[#0E7C6B] text-white text-xs font-semibold hover:bg-[#0B6355] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C6B]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg border border-[#DCE4DF] bg-white text-[#13201B] hover:bg-[#F2F6F4]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#DCE4DF] bg-white px-4 py-3 space-y-1"
        >
          {NAV_LINKS.map((link) => {
            const active = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] ${
                  active
                    ? 'bg-[#EEF6F3] text-[#0E7C6B] font-semibold'
                    : 'text-[#4C5E56] hover:bg-[#FAFBF9]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
