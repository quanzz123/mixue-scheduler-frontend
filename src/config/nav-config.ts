import { NavGroup } from '@/types';

/**
 * Navigation configuration
 *
 * This configuration is used for both the sidebar navigation and Cmd+K bar.
 * Labels and titles hold i18n keys (with plain-text fallback via `defaultValue`).
 */
export const navGroups: NavGroup[] = [
  {
    label: 'nav.groups.management',
    items: [
      {
        title: 'nav.items.stores',
        url: '/stores',
        icon: 'store',
        shortcut: ['s', 's'],
        isActive: false,
        items: []
      },
      {
        title: 'nav.items.availabilities',
        url: '/availabilities',
        icon: 'calendar',
        shortcut: ['a', 'a'],
        isActive: false,
        items: []
      },
      {
        title: 'nav.items.schedules',
        url: '/schedules',
        icon: 'calendar',
        shortcut: ['l', 'l'],
        isActive: false,
        items: []
      },
      {
        title: 'nav.items.users',
        url: '/users',
        icon: 'teams',
        shortcut: ['u', 'u'],
        isActive: false,
        items: []
      }
    ]
  }
];
