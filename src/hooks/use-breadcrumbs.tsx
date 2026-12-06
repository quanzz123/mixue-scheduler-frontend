import { useLocation } from '@tanstack/react-router';
import { useMemo } from 'react';

type BreadcrumbItem = {
  title: string;
  link: string;
};

const routeMapping: Record<string, BreadcrumbItem[]> = {
  '/stores': [
    { title: 'Trang chủ', link: '/schedules' },
    { title: 'Cửa hàng', link: '/stores' }
  ],
  '/availabilities': [
    { title: 'Trang chủ', link: '/schedules' },
    { title: 'Lịch rảnh', link: '/availabilities' }
  ],
  '/schedules': [
    { title: 'Trang chủ', link: '/schedules' },
    { title: 'Xếp lịch', link: '/schedules' }
  ],
  '/users': [
    { title: 'Trang chủ', link: '/schedules' },
    { title: 'Nhân viên', link: '/users' }
  ]
};

const segmentLabels: Record<string, string> = {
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
