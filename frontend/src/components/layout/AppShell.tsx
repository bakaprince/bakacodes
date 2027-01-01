import { useEffect, useState, type ReactNode } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Compass,
  GitCompareArrows,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  PLATFORM_LIST,
  type AuthUser,
  type ConnectedProfile,
  type PlatformId,
} from '@bakacodes/shared';
import { PLATFORM_DOT_COLORS } from '../icons/platforms/PlatformIcon.js';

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
    label: 'Problems',
    shortLabel: 'Problems',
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
  user,
  activeSection,
  platformMode,
  onSelectPlatformMode,
  onNavigate,
  onOpenSearch,
  onLogout,
  profiles,
  isRefreshing,
  onRefreshAll,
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
    <div className="min-h-screen bg-[#F4F1EA] text-[#141517] flex flex-col">
      {/* Intelly-Style Floating Obsidian Sidebar (Tablet & Desktop >= 768px) */}
      <aside
        className={`hidden md:flex md:flex-col md:fixed md:top-3 md:bottom-3 md:left-3 rounded-[20px] bg-[#141517] text-[#FAF8F3] transition-[width] duration-[200ms] ease-[cubic-bezier(0.16,1,0.3,1)] z-30 ${sidebarWidth}`}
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
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
          )}
        </button>

        {/* Wordmark */}
        <div className="flex h-[64px] items-center justify-center xl:justify-start px-5">
          {!collapsed ? (
            <span className="hidden xl:inline text-[20px] font-bold tracking-tight text-[#FAF8F3]">
              bakacodes
            </span>
          ) : null}
          <span
            className={`${
              collapsed ? 'inline' : 'inline xl:hidden'
            } text-[16px] font-bold text-[#F5BCE0]`}
          >
            bc
          </span>
        </div>

        {/* Navigation Groups */}
        <nav aria-label="Primary navigation" className="flex-1 px-3 py-2 space-y-6 overflow-y-auto">
          {renderNavGroup(generalItems, 'General')}
          {renderNavGroup(toolsItems, 'Tools')}
        </nav>

        {/* Bottom Status & Logout Footer */}
        <div className="p-3 border-t border-[#242629] space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#1E2023] px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`h-2 w-2 rounded-full shrink-0 ${syncDotColor}`} />
              {!collapsed && (
                <span className="hidden xl:inline truncate font-mono text-[11px] text-[#FAF8F3]">
                  @{user.username} · {profiles.length}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onRefreshAll}
              disabled={isRefreshing}
              aria-label="Refresh connected profiles"
              className="text-[#8C8D92] hover:text-[#FAF8F3] disabled:opacity-40"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#F5BCE0]' : ''}`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            className="w-full flex items-center gap-3 rounded-[10px] px-3 py-1.5 text-left text-[12px] text-[#8C8D92] hover:bg-[#1E2023] hover:text-[#FAF8F3]"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="hidden xl:inline">Log out</span>}
          </button>
        </div>
      </aside>

      {/* Main Cream Workspace */}
      <div className={`flex-1 flex flex-col min-w-0 pb-[64px] md:pb-0 ${mainPadding}`}>
        {/* Top Utility Bar: Platform Mode Switcher + Scoped Search + Account Pill */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-[#F4F1EA]/95 backdrop-blur-sm px-4 md:px-6 py-3.5">
          {/* Top-Left: Platform Modes */}
          <nav
            aria-label="Platform modes"
            className="hidden lg:flex items-center gap-1 rounded-full bg-[#FAF8F3] border border-[#E7E2D8] p-1 overflow-x-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => onSelectPlatformMode('all')}
              className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.04em] transition-colors ${
                platformMode === 'all'
                  ? 'bg-[#141517] text-[#FAF8F3]'
                  : 'text-[#5C5E63] hover:text-[#141517]'
              }`}
            >
              ALL
            </button>
            {PLATFORM_LIST.map((pl) => {
              const active = platformMode === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onSelectPlatformMode(pl.id)}
                  title={pl.name}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.04em] transition-colors ${
                    active
                      ? 'bg-[#141517] text-[#FAF8F3]'
                      : 'text-[#5C5E63] hover:text-[#141517]'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: PLATFORM_DOT_COLORS[pl.id] }}
                    aria-hidden="true"
                  />
                  <span>{pl.shortName}</span>
                </button>
              );
            })}
          </nav>

          {/* Center: Scoped Search Pill */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex-1 max-w-[460px] h-[40px] flex items-center justify-between gap-3 rounded-full bg-[#FAF8F3] border border-[#E7E2D8] pl-1.5 pr-3 text-left hover:border-[#C5BEB0] transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-[28px] w-[28px] items-center justify-center rounded-full bg-[#F5BCE0] text-[#141517] shrink-0">
                <Search className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="truncate text-[13px] text-[#75777E]">
                Search problems, topics, similar…
              </span>
            </div>

            <kbd className="hidden sm:inline rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-2 py-0.5 font-mono text-[10px] text-[#5C5E63]">
              /
            </kbd>
          </button>

          {/* Right: Single Refresh Button + Signed-in Account Chip (no duplicate profile/settings icons) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefreshAll}
              disabled={isRefreshing}
              aria-label="Refresh data"
              title="Sync & Refresh"
              className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#141517] text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-[#F5BCE0]' : ''}`}
                strokeWidth={1.6}
              />
            </button>

            <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#E7E2D8] bg-[#FAF8F3] pl-1.5 pr-3 py-1">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F5BCE0] font-mono text-[11px] font-semibold uppercase text-[#141517]">
                {user.username.slice(0, 1)}
              </span>
              <span className="font-mono text-[11px] font-medium text-[#141517]">
                @{user.username}
              </span>
            </div>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-6 pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (< 768px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex md:hidden h-[58px] items-center justify-around bg-[#141517] text-[#FAF8F3] px-1"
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
