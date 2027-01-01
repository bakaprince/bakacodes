import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  Compass,
  GitCompareArrows,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Sparkles,
  Terminal,
  UserCheck,
  X,
} from 'lucide-react';

export type NavSection =
  | 'dashboard'
  | 'profiles'
  | 'discover'
  | 'similar'
  | 'recommendations'
  | 'analytics';

interface NavItem {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
  description: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Command Centre',
    icon: LayoutDashboard,
    description: 'Unified overview',
  },
  {
    id: 'profiles',
    label: 'Platform Profiles',
    icon: UserCheck,
    description: 'Connect & sync handles',
  },
  {
    id: 'discover',
    label: 'Problem Discovery',
    icon: Compass,
    description: 'Cross-platform catalog',
  },
  {
    id: 'similar',
    label: 'Similar Problems',
    icon: GitCompareArrows,
    description: 'Conceptual matching',
  },
  {
    id: 'recommendations',
    label: 'Recommendations',
    icon: Sparkles,
    description: 'Explainable next steps',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    description: 'Trends & comparisons',
  },
];

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  connectedCount: number;
  isRefreshing: boolean;
  onRefreshAll: () => void;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onNavigate,
  connectedCount,
  isRefreshing,
  onRefreshAll,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentItem = NAV_ITEMS.find((i) => i.id === activeSection) ?? NAV_ITEMS[0]!;

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F4F5F6] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#252B32] bg-[#0B0D10]">
        <div className="flex h-14 items-center gap-2.5 px-5 border-b border-[#252B32]">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-[#C4F36B] text-[#0B0D10]">
            <Terminal className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-[#F4F5F6]">
              BakaCodes
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#929AA5]">
              DSA Intelligence
            </span>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  active
                    ? 'bg-[#1B2128] text-[#F4F5F6] border border-[#252B32]'
                    : 'text-[#929AA5] hover:bg-[#13171C] hover:text-[#F4F5F6] border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-[#C4F36B]' : 'text-[#929AA5]'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#252B32] p-4">
          <div className="rounded-md border border-[#252B32] bg-[#13171C] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#929AA5]">Connected Profiles</span>
              <span className="font-mono font-semibold tabular-nums text-[#F4F5F6]">
                {connectedCount}
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[#929AA5]">
              One Place. Every Platform. Zero fabricated data.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 bg-[#0B0D10] border-r border-[#252B32] flex flex-col">
            <div className="flex h-14 items-center justify-between px-4 border-b border-[#252B32]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded bg-[#C4F36B] text-[#0B0D10]">
                  <Terminal className="h-4 w-4 stroke-[2.25]" aria-hidden="true" />
                </div>
                <span className="text-sm font-semibold">BakaCodes</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded p-1.5 text-[#929AA5] hover:bg-[#1B2128] hover:text-[#F4F5F6]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                      active
                        ? 'bg-[#1B2128] text-[#F4F5F6] border border-[#252B32]'
                        : 'text-[#929AA5] hover:bg-[#13171C] hover:text-[#F4F5F6] border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-[#C4F36B]' : 'text-[#929AA5]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#252B32] bg-[#0B0D10]/95 backdrop-blur px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded p-1.5 text-[#929AA5] hover:bg-[#1B2128] hover:text-[#F4F5F6]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-[#F4F5F6]">
                {currentItem.label}
              </h1>
              <p className="hidden sm:block truncate text-xs text-[#929AA5]">
                {currentItem.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRefreshAll}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#252B32] bg-[#13171C] px-3 py-1.5 text-xs font-medium text-[#F4F5F6] hover:bg-[#1B2128] disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#C4F36B] ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
