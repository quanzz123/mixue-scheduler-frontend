import type { Role } from '../../api/types';

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Quản trị viên',
  SHIFT_LEADER: 'Trưởng ca',
  PART_TIME: 'Nhân viên'
};

export const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Role[]).map((value) => ({
  value,
  label: ROLE_LABELS[value]
}));
