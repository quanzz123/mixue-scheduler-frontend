import { NavGroup } from '@/types';

/**
 * Navigation configuration
 *
 * This configuration is used for both the sidebar navigation and Cmd+K bar.
 * Items are organized into groups, each rendered with a SidebarGroupLabel.
 */
export const navGroups: NavGroup[] = [
  {
    label: 'Quản lý',
    items: [
      {
        title: 'Cửa hàng',
        url: '/stores',
        icon: 'store',
        shortcut: ['s', 's'],
        isActive: false,
        items: []
      },
      {
        title: 'Lịch rảnh',
        url: '/availabilities',
        icon: 'calendar',
        shortcut: ['a', 'a'],
        isActive: false,
        items: []
      },
      {
        title: 'Xếp lịch',
        url: '/schedules',
        icon: 'calendar',
        shortcut: ['l', 'l'],
        isActive: false,
        items: []
      },
      {
        title: 'Nhân viên',
        url: '/users',
        icon: 'teams',
        shortcut: ['u', 'u'],
        isActive: false,
        items: []
      }
    ]
  }
];
