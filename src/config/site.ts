/**
 * Central site metadata used for SEO, Open Graph / Twitter cards, the sitemap,
 * and the `llms.txt` AEO file.
 *
 * `url` is the canonical production origin — update it to your deployed domain.
 * It is used to build absolute URLs for og:image / twitter:image and the sitemap.
 */
export const siteConfig = {
  name: 'Mixue Scheduler',
  // Canonical production URL — change this to your deployed Vercel/custom domain.
  url: 'https://cms.qdevdc.click/',
  description:
    'Hệ thống quản lý lịch làm việc, ca làm, đăng ký lịch rảnh và điều phối nhân sự cho chuỗi cửa hàng Mixue.',
  // Path (relative to the site root) of the Open Graph / Twitter share image.
  ogImage: '/tanstack-dashboard.png',
  keywords: [
    'Mixue Scheduler',
    'Quản lý ca làm',
    'Lịch làm việc',
    'Lịch rảnh nhân viên',
    'Quản lý cửa hàng',
    'Mixue'
  ]
} as const;

export type SiteConfig = typeof siteConfig;
