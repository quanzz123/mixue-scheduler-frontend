import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import { ROLE_LABELS } from '@/lib/roles';
import type { Role, StoreStaffFilters } from '../api/types';

/** Raw toolbar state; each select holds '' for "all". */
export type ToolbarState = {
  search: string;
  role: '' | Role;
  status: '' | 'active' | 'inactive';
  primary: '' | 'primary' | 'other';
};

export const INITIAL_STATE: ToolbarState = { search: '', role: '', status: '', primary: '' };

/** Maps the toolbar state to the staff API filters; `search` is passed in so it can be debounced. */
export function toFilters(state: ToolbarState, search: string): StoreStaffFilters {
  return {
    ...(search.trim() && { search: search.trim() }),
    ...(state.role && { role: state.role }),
    ...(state.status && { isActive: state.status === 'active' }),
    ...(state.primary && { isPrimary: state.primary === 'primary' })
  };
}

interface StoreStaffToolbarProps {
  state: ToolbarState;
  onChange: <K extends keyof ToolbarState>(key: K, value: ToolbarState[K]) => void;
  onReset: () => void;
  /** Whether any filter is active (shows the reset button). */
  isFiltering: boolean;
}

export function StoreStaffToolbar({
  state,
  onChange,
  onReset,
  isFiltering
}: StoreStaffToolbarProps) {
  // One row: the search box takes the free space, the rest keep their size (scrolls when narrow).
  return (
    <div className='flex items-center gap-2 overflow-x-auto [&>*]:shrink-0'>
      <div className='relative min-w-48 flex-1'>
        <Icons.search className='pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
        <Input
          value={state.search}
          onChange={(e) => onChange('search', e.target.value)}
          placeholder='Tìm theo tên hoặc SĐT...'
          aria-label='Tìm nhân viên'
          className='pl-8'
        />
      </div>
      <NativeSelect
        aria-label='Lọc theo vai trò'
        value={state.role}
        onChange={(e) => onChange('role', e.target.value as ToolbarState['role'])}
      >
        <option value=''>Tất cả vai trò</option>
        <option value='SHIFT_LEADER'>{ROLE_LABELS.SHIFT_LEADER}</option>
        <option value='PART_TIME'>{ROLE_LABELS.PART_TIME}</option>
      </NativeSelect>
      <NativeSelect
        aria-label='Lọc theo trạng thái'
        value={state.status}
        onChange={(e) => onChange('status', e.target.value as ToolbarState['status'])}
      >
        <option value=''>Tất cả trạng thái</option>
        <option value='active'>Hoạt động</option>
        <option value='inactive'>Đã khóa</option>
      </NativeSelect>
      <NativeSelect
        aria-label='Lọc theo quán chính'
        value={state.primary}
        onChange={(e) => onChange('primary', e.target.value as ToolbarState['primary'])}
      >
        <option value=''>Tất cả cửa hàng</option>
        <option value='primary'>Quán chính</option>
        <option value='other'>Không phải quán chính</option>
      </NativeSelect>
      {isFiltering ? (
        <Button variant='ghost' size='sm' onClick={onReset}>
          <Icons.close className='mr-1 h-4 w-4' /> Xóa bộ lọc
        </Button>
      ) : null}
    </div>
  );
}
