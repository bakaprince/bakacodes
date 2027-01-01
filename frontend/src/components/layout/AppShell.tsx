import { useEffect, useState, type ReactNode } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Compass,
  GitCompareArrows,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type {
  AuthUser,
  ConnectedProfile,
  PlatformId,
} from '@bakacodes/shared';
import { BakaLogo } from '../icons/BakaLogo.js';

export type NavSection =
  | 'dashboard'
  | 'discover'
  | 'similar'
  | 'recommendations'
  | 'analytics'
  | 'profiles'
  | 'settings';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  group: 'General' | 'Tools';
  icon: typeof LayoutDashboard;
  shortcut: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Home',
    group: 'General',
    icon: LayoutDashboard,
    shortcut: 'g d',
  },
  {
    id: 'discover',
    label: 'Problem Sheets',
    shortLabel: 'Sheets',
    group: 'General',
    icon: Compass,
    shortcut: 'g p',
  },
  {
    id: 'similar',
    label: 'Similar',
    shortLabel: 'Similar',
    group: 'General',
    icon: GitCompareArrows,
    shortcut: 'g s',
  },
  {
    id: 'recommendations',
    label: 'Practice Queue',
    shortLabel: 'Queue',
    group: 'General',
    icon: Sparkles,
    shortcut: 'g r',
  },
  {
    id: 'analytics',
    label: 'Statistics & reports',
    shortLabel: 'Stats',
    group: 'General',
    icon: BarChart3,
    shortcut: 'g a',
  },
  {
    id: 'profiles',
    label: 'Profiles & Sync',
    shortLabel: 'Profiles',
    group: 'Tools',
    icon: UserCheck,
    shortcut: 'g c',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    group: 'Tools',
    icon: Settings,
    shortcut: 'g ,',
  },
];

const MOBILE_TABS: NavSection[] = [
  'dashboard',
  'discover',
  'similar',
  'recommendations',
  'profiles',
];

interface AppShellProps {
  user: AuthUser;
  activeSection: NavSection;
  platformMode: 'all' | PlatformId;
  onSelectPlatformMode: (mode: 'all' | PlatformId) => void;
  onNavigate: (section: NavSection) => void;
  onOpenSearch: () => void;
  onLogout: () => void;
  profiles: ConnectedProfile[];
  isRefreshing: boolean;
  onRefreshAll: () => void;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onNavigate,
  onOpenSearch,
  onLogout,
  profiles,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let gPressed = false;
    let gTimer: ReturnType<typeof setTimeout> | null = null;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenSearch();
        return;
      }

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        onOpenSearch();
        return;
      }

      if (e.key === '[') {
        e.preventDefault();
        setCollapsed((c) => !c);
        return;
      }

      if (e.key.toLowerCase() === 'g' && !gPressed) {
        gPressed = true;
        if (gTimer) clearTimeout(gTimer);
        gTimer = setTimeout(() => {
          gPressed = false;
        }, 800);
        return;
      }

      if (gPressed) {
        gPressed = false;
        if (gTimer) clearTimeout(gTimer);
        const k = e.key.toLowerCase();
        if (k === 'd') onNavigate('dashboard');
        else if (k === 'p') onNavigate('discover');
        else if (k === 's') onNavigate('similar');
        else if (k === 'r') onNavigate('recommendations');
        else if (k === 'a') onNavigate('analytics');
        else if (k === 'c') onNavigate('profiles');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (gTimer) clearTimeout(gTimer);
    };
  }, [onNavigate, onOpenSearch]);

  const hasError = profiles.some((p) => p.connectionStatus === 'error');
  const hasStale = profiles.some((p) => p.statistics?.freshness === 'stale');
  const syncDotColor =
    profiles.length === 0
      ? 'bg-[#75777E]'
      : hasError
        ? 'bg-[#F87171]'
        : hasStale
          ? 'bg-[#F3D96B]'
          : 'bg-[#AFC072]';

  const sidebarWidth = collapsed ? 'md:w-[72px]' : 'md:w-[72px] xl:w-[228px]';
  const mainPadding = collapsed ? 'md:pl-[88px]' : 'md:pl-[88px] xl:pl-[248px]';

  const generalItems = NAV_ITEMS.filter((i) => i.group === 'General');
  const toolsItems = NAV_ITEMS.filter((i) => i.group === 'Tools');

  const renderNavGroup = (items: NavItem[], groupLabel: string) => (
    <div className="space-y-1">
      {!collapsed && (
        <div className="hidden xl:block px-3 pb-1 text-[11px] font-medium text-[#75777E]">
          {groupLabel}
        </div>
      )}
      {items.map((item) => {
        const Icon = item.icon;
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={active ? 'page' : undefined}
            title={`${item.label} (${item.shortcut})`}
            className={`w-full flex items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[13px] transition-colors ${
              active
                ? 'bg-[#242629] text-[#FAF8F3] font-medium'
                : 'text-[#8C8D92] hover:bg-[#1E2023] hover:text-[#FAF8F3]'
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                active ? 'text-[#F5BCE0]' : 'text-[#8C8D92]'
              }`}
              strokeWidth={1.6}
              aria-hidden="true"
            />
            {!collapsed && (
              <span className="hidden xl:flex flex-1 items-center justify-between truncate">
                <span className="truncate">{item.label}</span>
                {item.id === 'profiles' && (
                  <span className={`h-2 w-2 rounded-full ${syncDotColor}`} />
                )}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-[#F4F1EA] text-[#141517] flex flex-col">
      {/* Intelly-Style Floating Obsidian Sidebar (Tablet & Desktop >= 768px) */}
      <aside
        className={`animate-sidebar-enter hidden md:flex md:flex-col md:fixed md:top-3 md:bottom-3 md:left-3 rounded-[20px] bg-[#141517] text-[#FAF8F3] transition-[width] duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] z-30 ${sidebarWidth}`}
      >
        {/* Collapse Pill Button on Right Seam */}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title="Toggle sidebar ([)"
          className="hidden xl:flex absolute -right-3 top-6 h-6 w-6 items-center justify-center rounded-full bg-[#F5BCE0] text-[#141517] shadow-sm hover:scale-105 transition-transform"
        >
          {collapsed ? (
            <ChevronRight key="expand" className="animate-icon-blur h-3.5 w-3.5" strokeWidth={2.2} />
          ) : (
            <ChevronLeft key="collapse" className="animate-icon-blur h-3.5 w-3.5" strokeWidth={2.2} />
          )}
        </button>

        {/* Wordmark + SVG Logo */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          aria-label="Go to Dashboard"
          title="Go to Dashboard"
          className="flex h-[64px] w-full items-center justify-center xl:justify-start gap-2.5 px-4 text-left hover:opacity-90 transition-opacity cursor-pointer"
        >
          <BakaLogo size={28} />
          {!collapsed && (
            <span className="hidden xl:inline text-[19px] font-bold tracking-tight text-[#FAF8F3]">
              bakacodes
            </span>
          )}
        </button>

        {/* Navigation Groups */}
        <nav aria-label="Primary navigation" className="flex-1 px-3 py-2 flex flex-col justify-between gap-6 overflow-y-auto">
          {renderNavGroup(generalItems, 'General')}
          {renderNavGroup(toolsItems, 'Tools')}
        </nav>

        {/* Bottom Logout Footer (no duplicate @username or refresh icon) */}
        <div className="p-3 border-t border-[#242629]">
          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            className="w-full flex items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[13px] text-[#8C8D92] hover:bg-[#1E2023] hover:text-[#FAF8F3]"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="hidden xl:inline">Log out</span>}
          </button>
        </div>
      </aside>

      {/* Compact Mobile Top Header (< 768px) */}
      <header className="sticky top-0 z-20 flex md:hidden items-center justify-between gap-2 bg-[#F4F1EA]/95 backdrop-blur-sm border-b border-[#E7E2D8] px-4 py-2.5">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2 text-left cursor-pointer"
          aria-label="Go to Dashboard"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#141517]">
            <BakaLogo size={20} />
          </span>
          <span className="text-[16px] font-bold tracking-tight text-[#141517]">
            bakacodes
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            aria-label="Statistics and reports"
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
              activeSection === 'analytics'
                ? 'border-[#141517] bg-[#141517] text-[#FAF8F3]'
                : 'border-[#E7E2D8] bg-[#FAF8F3] text-[#141517]'
            }`}
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E2D8] bg-[#FAF8F3] text-[#141517]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Settings"
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
              activeSection === 'settings'
                ? 'border-[#141517] bg-[#141517] text-[#FAF8F3]'
                : 'border-[#E7E2D8] bg-[#FAF8F3] text-[#141517]'
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Cream Workspace */}
      <div className={`flex-1 flex flex-col min-w-0 pb-[78px] md:pb-0 ${mainPadding}`}>
        {/* Main Content Canvas */}
        <main
          style={{ animationDelay: '120ms' }}
          className="animate-rise-up flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-6 pt-5 md:pt-6 pb-8"
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (< 768px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex md:hidden min-h-[60px] pb-[env(safe-area-inset-bottom)] items-center justify-around bg-[#141517] text-[#FAF8F3] px-1 border-t border-[#242629]"
      >
        {MOBILE_TABS.map((tabId) => {
          const item = NAV_ITEMS.find((i) => i.id === tabId)!;
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[56px] h-[44px] rounded-[10px] px-2 transition-colors ${
                active ? 'text-[#F5BCE0]' : 'text-[#8C8D92]'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              <span className="text-[10px] font-medium">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
