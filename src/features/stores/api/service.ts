// ============================================================
// Store Service — Data Access Layer
// ============================================================
// Talks to the Mixue Scheduler backend (`/stores`, see fe-integration.md) from
// TanStack Start server functions, so the JWT never reaches the browser.
// ============================================================

import { createServerFn } from '@tanstack/react-start';
import * as z from 'zod';
import { authMiddleware } from '@/features/auth/api/middleware';
import { apiFetch } from '@/lib/api.server';
import { storeFormSchema } from '../schemas/store';
import { syncStoreStaffSchema } from '../schemas/store-staff';
import type {
  AssignableUser,
  Store,
  StoreShiftRequirement,
  StoreStaff,
  StoreStaffResponse,
  StoresResponse
} from './types';

const idSchema = z.string().min(1);

const storeFiltersSchema = z.object({
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(100).optional(),
  search: z.string().optional()
});

export const getStores = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(storeFiltersSchema)
  .handler(({ data }) => {
    const { page = 1, limit = 10, ...filters } = data;
    return apiFetch<StoresResponse>('/stores', {
      query: { ...filters, limit, offset: (page - 1) * limit }
    });
  });

export const createStore = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(storeFormSchema)
  .handler(({ data }) => apiFetch<Store>('/stores', { method: 'POST', body: data }));

export const updateStore = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ id: idSchema, values: storeFormSchema }))
  .handler(({ data }) =>
    apiFetch<Store>(`/stores/${data.id}`, { method: 'PATCH', body: data.values })
  );

export const deleteStore = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(idSchema)
  .handler(async ({ data: id }) => {
    await apiFetch<Store>(`/stores/${id}`, { method: 'DELETE' });
    return { id };
  });

/** Staff currently assigned to a store (up to the backend's page limit of 100). */
export const getStoreStaff = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      storeId: idSchema,
      search: z.string().optional(),
      role: z.enum(['ADMIN', 'SHIFT_LEADER', 'PART_TIME']).optional(),
      isActive: z.boolean().optional(),
      isPrimary: z.boolean().optional()
    })
  )
  .handler(({ data: { storeId, ...filters } }) =>
    apiFetch<StoreStaffResponse>(`/stores/${storeId}/staff`, {
      query: { ...filters, limit: 100, offset: 0 }
    })
  );

/** Every active shift leader / part-timer, to pick from when assigning staff. */
export const getAssignableUsers = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(() =>
    apiFetch<AssignableUser[]>('/users/all', {
      query: { roles: 'PART_TIME,SHIFT_LEADER', isActive: true }
    })
  );

export const syncStoreStaff = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ storeId: idSchema, values: syncStoreStaffSchema }))
  .handler(({ data }) =>
    apiFetch<StoreStaff[]>(`/stores/${data.storeId}/staff`, { method: 'PUT', body: data.values })
  );

export const getStoreShiftRequirements = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(idSchema)
  .handler(({ data: storeId }) =>
    apiFetch<StoreShiftRequirement[]>(`/stores/${storeId}/shift-requirements`)
  );

const shiftRequirementItemSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  period: z.enum(['MORNING', 'AFTERNOON', 'EVENING']),
  requiredStaff: z.number().int().min(1).max(20)
});

export const syncStoreShiftRequirements = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      storeId: idSchema,
      items: z.array(shiftRequirementItemSchema).max(21)
    })
  )
  .handler(({ data }) =>
    apiFetch<StoreShiftRequirement[]>(`/stores/${data.storeId}/shift-requirements`, {
      method: 'PUT',
      body: { items: data.items }
    })
  );
