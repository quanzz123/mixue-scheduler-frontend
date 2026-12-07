import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { NotificationCard } from '@/components/ui/notification-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useHydrated, useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useNotificationStore } from '../utils/store';

const actionRoutes: Record<string, string> = {
  view: '/overview',
  'view-product': '/product',
  billing: '/overview',
  open: '/kanban',
  'open-chat': '/chat'
};

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotificationStore();
  const router = useRouter();
  // Relative times ("5m ago") depend on the viewer's clock, and the mock
  // timestamps are created when the module loads (server boot vs page load),
  // so the server's text never matches. Show them only after hydration.
  const hydrated = useHydrated();
  const count = unreadCount();

  const unreadNotifications = notifications.filter((n) => n.status === 'unread');
  const readNotifications = notifications.filter((n) => n.status === 'read');

  const renderList = (items: typeof notifications) => {
    if (items.length === 0) {
      return (
        <div className='flex flex-col items-center justify-center py-16'>
          <Icons.notification className='mb-3 h-10 w-10 text-muted-foreground/40' />
          <p className='text-sm text-muted-foreground'>{t('notifications.empty')}</p>
        </div>
      );
    }

    return (
      <div className='flex flex-col gap-2'>
        {items.map((notification) => (
          <NotificationCard
            key={notification.id}
            id={notification.id}
            title={notification.title}
            body={notification.body}
            status={notification.status}
            createdAt={hydrated ? notification.createdAt : undefined}
            actions={notification.actions}
            onMarkAsRead={markAsRead}
            onAction={(notifId, actionId) => {
              const route = actionRoutes[actionId];
              if (route) {
                markAsRead(notifId);
                router.navigate({ to: route });
              }
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <PageContainer
      pageTitle={t('notifications.title')}
      pageDescription={t('notifications.description')}
      pageHeaderAction={
        count > 0 ? (
          <Button variant='outline' size='sm' onClick={markAllAsRead}>
            {t('notifications.markAllRead')}
          </Button>
        ) : undefined
      }
    >
      <Tabs defaultValue='all'>
        <TabsList>
          <TabsTrigger value='all'>
            {t('notifications.tabs.all', { count: notifications.length })}
          </TabsTrigger>
          <TabsTrigger value='unread'>
            {t('notifications.tabs.unread', { count: unreadNotifications.length })}
          </TabsTrigger>
          <TabsTrigger value='read'>
            {t('notifications.tabs.read', { count: readNotifications.length })}
          </TabsTrigger>
        </TabsList>
        <TabsContent value='all' className='mt-4'>
          {renderList(notifications)}
        </TabsContent>
        <TabsContent value='unread' className='mt-4'>
          {renderList(unreadNotifications)}
        </TabsContent>
        <TabsContent value='read' className='mt-4'>
          {renderList(readNotifications)}
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
