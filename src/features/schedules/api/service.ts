import { createServerFn } from '@tanstack/react-start';
import * as z from 'zod';
import { authMiddleware } from '@/features/auth/api/middleware';
import { apiFetch, apiFetchFile } from '@/lib/api.server';
import type {
  AutoGenerateSchedulesResponse,
  PublishSchedulesResponse,
  StoreOption,
  StoreShiftRequirement,
  StoreStaffMember,
  SystemStaffUser,
  UserAvailability,
  WeeklySchedulesResponse
} from './types';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const periodSchema = z.enum(['MORNING', 'AFTERNOON', 'EVENING']);

const scheduleFiltersSchema = z.object({
  startDate: dateSchema,
  endDate: dateSchema,
  storeId: z.string().min(1).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional()
});

export const getSchedules = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(scheduleFiltersSchema)
  .handler(({ data }) =>
    apiFetch<WeeklySchedulesResponse>('/schedules', {
      query: data
    })
  );

/** Exports all schedules matching the filters as a base64-encoded `.xlsx` file. */
export const exportAllSchedules = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(scheduleFiltersSchema)
  .handler(({ data }) => apiFetchFile('/schedules/export-all', data));

/** Exports schedules for a single store as a base64-encoded `.xlsx` file. */
export const exportStoreSchedules = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(scheduleFiltersSchema.extend({ storeId: z.string().min(1) }))
  .handler(({ data }) => apiFetchFile('/schedules/export', data));

export const bulkSyncSchedules = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      startDate: dateSchema,
      endDate: dateSchema,
      forceOverride: z.boolean().optional(),
      stores: z
        .array(
          z.object({
            storeId: z.string().min(1),
            items: z.array(
              z.object({
                workDate: dateSchema,
                period: periodSchema,
                userIds: z.array(z.string().min(1))
              })
            )
          })
        )
        .min(1)
    })
  )
  .handler(({ data }) =>
    apiFetch<WeeklySchedulesResponse>('/schedules/bulk-sync', {
      method: 'PUT',
      body: data
    })
  );

export const publishSchedules = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      startDate: dateSchema,
      endDate: dateSchema,
      storeId: z.string().min(1).optional()
    })
  )
  .handler(({ data }) =>
    apiFetch<PublishSchedulesResponse>('/schedules/publish', {
      method: 'POST',
      body: data
    })
  );

export const autoGenerateSchedules = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      storeId: z.string().min(1),
      startDate: dateSchema,
      endDate: dateSchema
    })
  )
  .handler(({ data }) =>
    apiFetch<AutoGenerateSchedulesResponse>('/schedules/auto-generate', {
      method: 'POST',
      body: data
    })
  );

export const autoGenerateBulkSchedules = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(
    z.object({
      storeIds: z.array(z.string().min(1)).min(1).optional(),
      startDate: dateSchema,
      endDate: dateSchema
    })
  )
  .handler(({ data }) =>
    apiFetch<AutoGenerateSchedulesResponse>('/schedules/auto-generate-bulk', {
      method: 'POST',
      body: data
    })
  );

export const getScheduleStores = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async () => {
    const res = await apiFetch<{ items: StoreOption[] }>('/stores', {
      query: { limit: 100, offset: 0 }
    });
    return res.items;
  });

export const getStoreShiftRequirements = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(z.string().min(1))
  .handler(({ data: storeId }) =>
    apiFetch<StoreShiftRequirement[]>(`/stores/${storeId}/shift-requirements`)
  );

export const getStoreStaffList = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(z.string().min(1))
  .handler(async ({ data: storeId }) => {
    const res = await apiFetch<{ items: StoreStaffMember[] }>(`/stores/${storeId}/staff`, {
      query: { limit: 100, offset: 0, isActive: true }
    });
    return res.items;
  });

export const getSystemStaffList = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(() =>
    apiFetch<SystemStaffUser[]>('/users/all', {
      query: { roles: 'PART_TIME,SHIFT_LEADER', isActive: true }
    })
  );

export const getWeeklyAvailabilities = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(z.object({ startDate: dateSchema, endDate: dateSchema }))
  .handler(async ({ data }) => {
    const res = await apiFetch<{ items: UserAvailability[] }>('/availabilities', {
      query: { ...data, limit: 100, offset: 0 }
    });
    return res.items;
  });
