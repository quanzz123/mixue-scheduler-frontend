import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50];

interface AvailabilityPaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function AvailabilityPagination({
  page,
  limit,
  total,
  onPageChange,
  onLimitChange
}: AvailabilityPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div className='flex flex-wrap items-center gap-4 text-sm'>
      <span className='text-muted-foreground'>Tổng {total} nhân viên</span>

      <div className='flex items-center gap-2'>
        <span className='hidden text-muted-foreground sm:inline'>Số dòng</span>
        <Select
          value={`${limit}`}
          onValueChange={(value) => {
            if (value == null) return;
            onLimitChange(Number(value));
          }}
        >
          <SelectTrigger aria-label='Số dòng mỗi trang' className='h-8 w-18 [&[data-size]]:h-8'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent side='top'>
            <SelectGroup>
              {PAGE_SIZE_OPTIONS.map((size) => (
                <SelectItem key={size} value={`${size}`}>
                  {size}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <span className='font-medium'>
        Trang {page} / {totalPages}
      </span>

      <div className='flex items-center gap-1'>
        <Button
          variant='outline'
          size='icon'
          className='hidden size-8 lg:flex'
          aria-label='Trang đầu'
          disabled={!canPrev}
          onClick={() => onPageChange(1)}
        >
          <Icons.chevronsLeft className='h-4 w-4' />
        </Button>
        <Button
          variant='outline'
          size='icon'
          className='size-8'
          aria-label='Trang trước'
          disabled={!canPrev}
          onClick={() => onPageChange(page - 1)}
        >
          <Icons.chevronLeft className='h-4 w-4' />
        </Button>
        <Button
          variant='outline'
          size='icon'
          className='size-8'
          aria-label='Trang sau'
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
        >
          <Icons.chevronRight className='h-4 w-4' />
        </Button>
        <Button
          variant='outline'
          size='icon'
          className='hidden size-8 lg:flex'
          aria-label='Trang cuối'
          disabled={!canNext}
          onClick={() => onPageChange(totalPages)}
        >
          <Icons.chevronsRight className='h-4 w-4' />
        </Button>
      </div>
    </div>
  );
}
