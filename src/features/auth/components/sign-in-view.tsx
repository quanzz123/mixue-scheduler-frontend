import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { SignInForm } from './user-auth-form';
import { InteractiveGridPattern } from './interactive-grid';

export default function SignInViewPage() {
  return (
    <div className='relative flex min-h-screen flex-col items-center justify-center overflow-hidden md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='relative hidden h-full flex-col p-10 lg:flex dark:border-r'>
        <div className='absolute inset-0 bg-sidebar' />
        <div className='relative z-20 flex items-center gap-2.5 text-lg font-semibold text-sidebar-foreground'>
          <div className='flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground'>
            <Icons.logo className='size-4' aria-hidden='true' />
          </div>
          <span>Mixue Scheduler</span>
        </div>
        <InteractiveGridPattern
          className={cn(
            'mask-[radial-gradient(400px_circle_at_center,white,transparent)]',
            'inset-x-0 inset-y-[0%] h-full skew-y-12'
          )}
        />
        <div className='relative z-20 mt-auto text-sidebar-foreground'>
          <blockquote className='space-y-2'>
            <p className='text-lg'>
              &ldquo;Quản lý lịch rảnh, sắp xếp ca làm tự động và điều phối nhân sự giữa các cửa
              hàng Mixue chỉ trên một màn hình.&rdquo;
            </p>
            <footer className='text-sm text-sidebar-foreground/70'>
              Hệ thống điều phối ca làm Mixue
            </footer>
          </blockquote>
        </div>
      </div>
      <div className='flex h-full items-center justify-center p-4 lg:p-8'>
        <div className='mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]'>
          <div className='flex flex-col space-y-2 text-center'>
            <h1 className='text-2xl font-semibold tracking-tight'>Đăng nhập</h1>
            <p className='text-sm text-muted-foreground'>
              Nhập số điện thoại và mật khẩu để đăng nhập
            </p>
          </div>
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
