import type { Role } from '@/features/auth/api/types';

/** Display names for backend roles, shared by every feature that shows a user's role. */
export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Quản trị viên',
  SHIFT_LEADER: 'Trưởng ca',
  PART_TIME: 'Nhân viên'
};
