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
      // {
      //   title: 'Dashboard',
      //   url: '/overview',
      //   icon: 'dashboard',
      //   isActive: false,
      //   shortcut: ['d', 'd'],
      //   items: []
      // },
      // {
      //   title: 'Product',
      //   url: '/product',
      //   icon: 'product',
      //   shortcut: ['p', 'p'],
      //   isActive: false,
      //   items: []
      // },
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
      },
      // {
      //   title: 'Kanban',
      //   url: '/kanban',
      //   icon: 'kanban',
      //   shortcut: ['k', 'k'],
      //   isActive: false,
      //   items: []
      // },
      // {
      //   title: 'Chat',
      //   url: '/chat',
      //   icon: 'chat',
      //   shortcut: ['c', 'c'],
      //   isActive: false,
      //   items: []
      // },
      // {
      //   title: 'AI Chat',
      //   url: '/ai-chat',
      //   icon: 'sparkles',
      //   shortcut: ['a', 'a'],
      //   isActive: false,
      //   items: []
      // }
    ]
  }
  // {
  //   label: 'Elements',
  //   items: [
  //     {
  //       title: 'Forms',
  //       url: '#',
  //       icon: 'forms',
  //       isActive: true,
  //       items: [
  //         {
  //           title: 'Basic Form',
  //           url: '/forms/basic',
  //           icon: 'forms',
  //           shortcut: ['f', 'f']
  //         },
  //         {
  //           title: 'Multi-Step Form',
  //           url: '/forms/multi-step',
  //           icon: 'forms'
  //         },
  //         {
  //           title: 'Sheet & Dialog',
  //           url: '/forms/sheet-form',
  //           icon: 'forms'
  //         },
  //         {
  //           title: 'Advanced Patterns',
  //           url: '/forms/advanced',
  //           icon: 'forms'
  //         }
  //       ]
  //     },
  //     {
  //       title: 'React Query',
  //       url: '/react-query',
  //       icon: 'code',
  //       isActive: false,
  //       items: []
  //     },
  //     {
  //       title: 'Icons',
  //       url: '/elements/icons',
  //       icon: 'palette',
  //       isActive: false,
  //       items: []
  //     }
  //   ]
  // },
  // {
  //   label: '',
  //   items: [
  //     {
  //       title: 'Account',
  //       url: '#',
  //       icon: 'account',
  //       isActive: true,
  //       items: [
  //         {
  //           title: 'Notifications',
  //           url: '/notifications',
  //           icon: 'notification',
  //           shortcut: ['n', 'n']
  //         }
  //       ]
  //     }
  //   ]
  // }
];
