import type { SidebarItem } from './DashboardShell';

export const customerSidebarItems: SidebarItem[] = [
  { label: 'My Account', to: '/account', end: true, icon: 'home' },
  { label: 'My Bookings', to: '/account/bookings', icon: 'ticket' },
  { label: 'Profile', to: '/account/profile', icon: 'user' },
  { label: 'Notifications', to: '/account/notifications', icon: 'bell' },
  { label: 'Settings', to: '/account/settings', icon: 'settings' },
];

export const organizerSidebarItems: SidebarItem[] = [
  { label: 'Dashboard', to: '/organizer', end: true, icon: 'home' },
  { label: 'My Events', to: '/organizer/events', icon: 'calendar' },
  { label: 'Bookings', to: '/organizer/bookings', icon: 'ticket' },
  { label: 'Analytics', to: '/organizer/analytics', icon: 'chart' },
  { label: 'Earnings', to: '/organizer/earnings', icon: 'wallet' },
  { label: 'Settings', to: '/organizer/settings', icon: 'settings' },
];

export const adminSidebarItems: SidebarItem[] = [
  { label: 'Dashboard', to: '/admin', end: true, icon: 'home' },
  { label: 'Manage Events', to: '/admin/events', icon: 'calendar' },
  { label: 'Transactions', to: '/admin/payments', icon: 'wallet' },
  { label: 'Users', to: '/admin/users', icon: 'users' },
  { label: 'Bookings', to: '/admin/bookings', icon: 'ticket' },
  { label: 'Reports', to: '/admin/reports', icon: 'chart' },
  { label: 'Settings', to: '/admin/settings', icon: 'settings' },
];
