import { useTranslation } from 'react-i18next';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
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
  const { t } = useTranslation();

  // One row: the search box takes the free space, the rest keep their size (scrolls when narrow).
  return (
    <div className='flex items-center gap-2 overflow-x-auto [&>*]:shrink-0'>
      <div className='relative min-w-48 flex-1'>
        <Icons.search className='pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
        <Input
          value={state.search}
          onChange={(e) => onChange('search', e.target.value)}
          placeholder={t('stores.staffTab.searchPlaceholder')}
          aria-label={t('stores.staffTab.searchAria')}
          className='pl-8'
        />
      </div>
      <NativeSelect
        aria-label={t('stores.staffTab.columns.role')}
        value={state.role}
        onChange={(e) => onChange('role', e.target.value as ToolbarState['role'])}
      >
        <option value=''>{t('stores.staffTab.allRoles')}</option>
        <option value='SHIFT_LEADER'>{t('roles.SHIFT_LEADER')}</option>
        <option value='PART_TIME'>{t('roles.PART_TIME')}</option>
      </NativeSelect>
      <NativeSelect
        aria-label={t('stores.staffTab.columns.status')}
        value={state.status}
        onChange={(e) => onChange('status', e.target.value as ToolbarState['status'])}
      >
        <option value=''>{t('stores.staffTab.allStatuses')}</option>
        <option value='active'>{t('stores.staffTab.active')}</option>
        <option value='inactive'>{t('stores.staffTab.inactive')}</option>
      </NativeSelect>
      <NativeSelect
        aria-label={t('stores.staffTab.columns.primary')}
        value={state.primary}
        onChange={(e) => onChange('primary', e.target.value as ToolbarState['primary'])}
      >
        <option value=''>{t('stores.staffTab.allStores')}</option>
        <option value='primary'>{t('stores.staffTab.primaryStore')}</option>
        <option value='other'>{t('stores.staffTab.otherStore')}</option>
      </NativeSelect>
      {isFiltering ? (
        <Button variant='ghost' size='sm' onClick={onReset}>
          <Icons.close className='mr-1 h-4 w-4' /> {t('actions.clearFilters')}
        </Button>
      ) : null}
    </div>
  );
}
