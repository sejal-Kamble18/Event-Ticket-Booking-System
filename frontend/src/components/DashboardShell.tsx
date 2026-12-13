import type { PropsWithChildren, ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Logo } from './brand/Logo';
import { useAuth } from '../lib/auth-context';

export type SidebarItem = {
  label: string;
  to: string;
  end?: boolean;
  icon: 'home' | 'ticket' | 'user' | 'bell' | 'settings' | 'calendar' | 'chart' | 'wallet' | 'shield' | 'users' | 'list';
};

function SidebarIcon({ icon }: { icon: SidebarItem['icon'] }) {
  const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, className: 'h-4 w-4 shrink-0' };
  switch (icon) {
    case 'home':
      return <svg {...common}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" /></svg>;
    case 'ticket':
      return <svg {...common}><path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 1 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 1 0 0-4V7Z" /></svg>;
    case 'user':
      return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></svg>;
    case 'bell':
      return <svg {...common}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>;
    case 'settings':
      return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></svg>;
    case 'calendar':
      return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
    case 'chart':
      return <svg {...common}><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 5-6" /></svg>;
    case 'wallet':
      return <svg {...common}><rect x="2" y="6" width="20" height="14" rx="2" /><path d="M16 13h6" /><circle cx="16" cy="13" r="1" /></svg>;
    case 'shield':
      return <svg {...common}><path d="M12 3 4 7v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7l-8-4Z" /></svg>;
    case 'users':
      return <svg {...common}><circle cx="9" cy="8" r="3.5" /><path d="M2 20a7 7 0 0 1 14 0" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14a5 5 0 0 1 5 5" /></svg>;
    case 'list':
      return <svg {...common}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>;
  }
}

export function DashboardShell({
  sectionLabel,
  title,
  action,
  items,
  children,
}: PropsWithChildren<{
  sectionLabel: string;
  title: string;
  action?: ReactNode;
  items: SidebarItem[];
}>) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <section className="shell py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:items-start">
        <aside
          aria-label={`${sectionLabel} navigation`}
          className="rounded-2xl border border-ink/10 bg-white p-3 shadow-sm lg:sticky lg:top-24"
        >
          <div className="mb-3 border-b border-ink/10 px-2 pb-3">
            <Logo variant="full" theme="light" size="sm" link />
          </div>
          <p className="px-3 pb-2 pt-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-navy">
            {sectionLabel}
          </p>
          <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-accent/10 text-navy'
                      : 'text-slate-600 hover:bg-sand/70 hover:text-ink'
                  }`
                }
              >
                <SidebarIcon icon={item.icon} />
                <span>{item.label}</span>
              </NavLink>
            ))}
            <button
              type="button"
              onClick={handleLogout}
              className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-accent/10 hover:text-navy lg:mt-2 lg:border-t lg:border-ink/10 lg:pt-3"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-4 w-4 shrink-0">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-display text-2xl font-bold tracking-[-.03em] text-ink sm:text-4xl">{title}</h1>
            {action}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
