import { Bell, CalendarCheck2, Compass, Home, MapPin, User } from 'lucide-react';
import { HomeServeLogo } from '@/src/components/common/UI';
import type { MainTab } from '@/src/types';

interface AppShellNavProps {
  activeTab: MainTab;
  unreadCount: number;
  selectedArea: string;
  selectedCityName: string;
  onSelectTab: (tab: MainTab) => void;
  onPostJob: () => void;
  onOpenLocation: () => void;
  showMobileHeader: boolean;
}

const TABS: { id: MainTab; label: string; Icon: typeof Home }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'explore', label: 'Explore', Icon: Compass },
  { id: 'bookings', label: 'My Bookings', Icon: CalendarCheck2 },
  { id: 'notifications', label: 'Notifications', Icon: Bell },
  { id: 'profile', label: 'Profile', Icon: User },
];

export function DesktopTopBar({
  activeTab,
  unreadCount,
  onSelectTab,
  onPostJob,
}: Omit<AppShellNavProps, 'selectedArea' | 'selectedCityName' | 'onOpenLocation' | 'showMobileHeader'>) {
  return (
    <header className="sticky top-0 z-40 hidden h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md lg:block">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="HomeServe Home"
        >
          <HomeServeLogo size="md" />
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="flex h-full items-center gap-7">
          {TABS.map(({ id, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`relative flex h-full items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#2563EB]' : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {label}
                {id === 'notifications' && unreadCount > 0 ? ` (${unreadCount})` : ''}
                {active && (
                  <span
                    className="absolute right-0 bottom-0 left-0 h-0.5 rounded-t-full bg-[#2563EB]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onPostJob}
          className="min-h-[40px] rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
        >
          Post a Job
        </button>
      </div>
    </header>
  );
}

export function MobileTopHeader({
  selectedArea,
  selectedCityName,
  unreadCount,
  onOpenLocation,
  onOpenNotifications,
}: {
  selectedArea: string;
  selectedCityName: string;
  unreadCount: number;
  onOpenLocation: () => void;
  onOpenNotifications: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md lg:hidden">
      <button
        type="button"
        onClick={onOpenLocation}
        className="flex min-w-0 items-center gap-2 text-left"
        aria-label={`Change location, currently ${selectedArea}, ${selectedCityName}`}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
          <MapPin className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold leading-tight text-[#0F172A]">
            {selectedArea}
          </span>
          <span className="block truncate text-[11px] leading-tight text-slate-500">
            {selectedCityName}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={onOpenNotifications}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>
    </header>
  );
}

export function MobileBottomNav({
  activeTab,
  unreadCount,
  onSelectTab,
}: {
  activeTab: MainTab;
  unreadCount: number;
  onSelectTab: (tab: MainTab) => void;
}) {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe lg:hidden"
    >
      <div className="grid h-[58px] grid-cols-5 items-center px-1">
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors ${
                active ? 'text-[#2563EB]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className="relative">
                <Icon className="h-[20px] w-[20px]" strokeWidth={active ? 2.4 : 1.9} />
                {id === 'notifications' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </span>
              <span className={`truncate text-[10px] leading-none tracking-tight ${active ? 'font-bold' : 'font-medium'}`}>
                {id === 'bookings' ? 'Bookings' : id === 'notifications' ? 'Alerts' : label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
