import {
  FileText,
  LayoutDashboard,
  Mail,
  PenSquare,
  Settings,
  X,
} from 'lucide-react';
import type {NavView} from '../types';

interface SidebarProps {
  activeView: NavView;
  draftCount: number;
  mobileOpen: boolean;
  onNavigate: (view: NavView) => void;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavView;
  label: string;
  icon: typeof LayoutDashboard;
  count?: number;
}

export function Sidebar({
  activeView,
  draftCount,
  mobileOpen,
  onNavigate,
  onCloseMobile,
}: SidebarProps) {
  const navItems: NavItem[] = [
    {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard},
    {id: 'generator', label: 'Generate Newsletter', icon: PenSquare},
    {
      id: 'history',
      label: 'My Newsletters',
      icon: FileText,
      count: draftCount > 0 ? draftCount : undefined,
    },
    {id: 'settings', label: 'Settings', icon: Settings},
  ];

  const isSelected = (id: NavView) => {
    if (id === 'generator' && activeView === 'editor') return false;
    return activeView === id;
  };

  const handleSelect = (id: NavView) => {
    onNavigate(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#111622] border-r border-slate-200/80 dark:border-slate-800/90">
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200/70 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4C1D95] text-white shadow-sm shrink-0">
            <Mail className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
            Letterly AI
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isSelected(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`group flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? 'bg-indigo-50/90 text-[#4C1D95] dark:bg-indigo-950/60 dark:text-indigo-200'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    active
                      ? 'text-[#4C1D95] dark:text-indigo-300'
                      : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
                  }`}
                  strokeWidth={active ? 2.1 : 1.8}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span className="ml-2 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-200/70 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => handleSelect('generator')}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4C1D95] hover:bg-[#3B0764] dark:bg-indigo-600 dark:hover:bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111622]"
        >
          <PenSquare className="h-4 w-4 shrink-0" />
          <span>New Newsletter</span>
        </button>
        <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
          Saved locally in this browser
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[252px]">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[268px] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
