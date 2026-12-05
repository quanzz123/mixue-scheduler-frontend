import { useLocation } from '@tanstack/react-router';
import { useMemo } from 'react';

type BreadcrumbItem = {
  title: string;
  link: string;
};

const routeMapping: Record<string, BreadcrumbItem[]> = {
  '/dashboard': [{ title: 'Trang chủ', link: '/dashboard/schedules' }],
  '/dashboard/stores': [
    { title: 'Trang chủ', link: '/dashboard/schedules' },
    { title: 'Cửa hàng', link: '/dashboard/stores' }
  ],
  '/dashboard/availabilities': [
    { title: 'Trang chủ', link: '/dashboard/schedules' },
    { title: 'Lịch rảnh', link: '/dashboard/availabilities' }
  ],
  '/dashboard/schedules': [
    { title: 'Trang chủ', link: '/dashboard/schedules' },
    { title: 'Xếp lịch', link: '/dashboard/schedules' }
  ],
  '/dashboard/users': [
    { title: 'Trang chủ', link: '/dashboard/schedules' },
    { title: 'Nhân viên', link: '/dashboard/users' }
  ]
};

const segmentLabels: Record<string, string> = {
  dashboard: 'Trang chủ',
  stores: 'Cửa hàng',
  availabilities: 'Lịch rảnh',
  schedules: 'Xếp lịch',
  users: 'Nhân viên'
};

export function useBreadcrumbs() {
  const { pathname } = useLocation();

  const breadcrumbs = useMemo(() => {
    if (routeMapping[pathname]) {
      return routeMapping[pathname];
    }

    const segments = pathname.split('/').filter(Boolean);
    return segments.map((segment, index) => {
      const path = `/${segments.slice(0, index + 1).join('/')}`;
      return {
        title: segmentLabels[segment] ?? segment.charAt(0).toUpperCase() + segment.slice(1),
        link: path
      };
    });
  }, [pathname]);

  return breadcrumbs;
}
