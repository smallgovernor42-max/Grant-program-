import {
  BarChart3,
  BookOpen,
  Bot,
  ClipboardCheck,
  ClipboardList,
  Compass,
  CreditCard,
  FileCheck2,
  FilePlus2,
  HelpCircle,
  Home as HomeIcon,
  Inbox,
  Mail,
  Megaphone,
  Scale,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type {AdminProfile} from '../types/applicant';
import type {NavSection} from '../types/chat';
import {Avatar} from './Avatar';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  totalUnread: number;
  adminProfile: AdminProfile;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: typeof Inbox;
}

const PORTAL_NAV_ITEMS: NavItemConfig[] = [
  {id: 'home', label: 'Home', icon: HomeIcon},
  {id: 'opportunities', label: 'Funding Directory', icon: Compass},
  {id: 'eligibility', label: 'Eligibility', icon: ClipboardCheck},
  {id: 'apply', label: 'Apply (Assist)', icon: FilePlus2},
  {id: 'status', label: 'Application Status', icon: ClipboardList},
  {id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck},
];

const GUIDANCE_NAV_ITEMS: NavItemConfig[] = [
  {id: 'how-nsf-works', label: 'How NSF Works', icon: Scale},
  {id: 'proposal-prep', label: 'Proposal Prep', icon: BookOpen},
  {id: 'faq', label: 'FAQ', icon: HelpCircle},
  {id: 'contact', label: 'Contact', icon: Mail},
  {id: 'privacy', label: 'Privacy', icon: ShieldCheck},
  {id: 'terms', label: 'Terms', icon: FileCheck2},
];

const WORKSPACE_NAV_ITEMS: NavItemConfig[] = [
  {id: 'inbox', label: 'Inbox', icon: Inbox},
  {id: 'ai-assistant', label: 'AI Assistant', icon: Bot},
  {id: 'contacts', label: 'Contacts', icon: Users},
  {id: 'campaigns', label: 'Campaigns', icon: Megaphone},
  {id: 'analytics', label: 'Analytics', icon: BarChart3},
  {id: 'payment-demo', label: 'Payment Demo', icon: CreditCard},
  {id: 'settings', label: 'Settings', icon: Settings},
];

function GrantConnectLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#0F2942" />
        <path
          d="M9.5 16.2C9.5 12.5 12.4 9.5 16.2 9.5C18.3 9.5 20.1 10.4 21.3 11.9L19.1 13.8C18.4 12.9 17.4 12.4 16.2 12.4C14 12.4 12.4 14.1 12.4 16.2C12.4 18.4 14 20 16.2 20C17.8 20 19 19.1 19.5 17.8H16.2V15.2H22.5V16.6C22.5 20.3 19.9 22.9 16.2 22.9C12.4 22.9 9.5 19.9 9.5 16.2Z"
          fill="white"
        />
      </svg>
      <span className="text-[17px] font-bold tracking-tight text-[#0F2942] whitespace-nowrap">
        GrantConnect
      </span>
    </div>
  );
}

export function Sidebar({
  activeSection,
  onSelectSection,
  totalUnread,
  adminProfile,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile?.();
  };

  const renderGroup = (title: string, items: NavItemConfig[]) => (
    <div className="space-y-0.5">
      <p className="px-3 pt-2 pb-1 text-[11px] font-semibold text-slate-400">
        {title}
      </p>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeSection === item.id;
        const showUnread = item.id === 'inbox' && totalUnread > 0;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavClick(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              isActive
                ? 'bg-[#0F2942] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5 whitespace-nowrap">
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-blue-200' : 'text-slate-500'
                }`}
              />
              <span>{item.label}</span>
            </span>
            {showUnread && (
              <span
                aria-label={`${totalUnread} unread messages`}
                className={`tabular-nums inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md text-[11px] font-semibold ${
                  isActive ? 'bg-blue-500 text-white' : 'bg-blue-600 text-white'
                }`}
              >
                {totalUnread}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 w-[236px]">
      <div className="flex-1 overflow-y-auto gc-scroll">
        <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          >
            <GrantConnectLogo />
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="min-[760px]:hidden inline-flex items-center justify-center h-10 w-10 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav aria-label="Primary navigation" className="p-3 space-y-2.5">
          {renderGroup('Assistance Portal', PORTAL_NAV_ITEMS)}
          {renderGroup('Guides & Info', GUIDANCE_NAV_ITEMS)}
          {renderGroup('Messaging & Tools', WORKSPACE_NAV_ITEMS)}
        </nav>
      </div>

      <div className="border-t border-slate-200 p-3 space-y-2 shrink-0">
        <div className="flex items-center gap-2.5 px-1.5 py-0.5">
          <Avatar src={adminProfile.avatarUrl} name={adminProfile.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {adminProfile.name}
            </p>
            <p className="text-xs text-slate-500 truncate">{adminProfile.title}</p>
          </div>
        </div>
        <p className="px-1.5 text-[11px] leading-snug text-slate-500">
          Independent Portal — Not affiliated with NSF.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden min-[760px]:flex shrink-0 h-full">{navContent}</aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex min-[760px]:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-xl">{navContent}</div>
        </div>
      )}
    </>
  );
}
