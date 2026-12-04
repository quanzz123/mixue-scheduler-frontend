import { ROLE_LABELS } from '@/lib/roles';
import type { Role } from '../../api/types';

export { ROLE_LABELS };

export const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Role[]).map((value) => ({
  value,
  label: ROLE_LABELS[value]
}));
