import { createServerFn } from '@tanstack/react-start';
import * as z from 'zod';
import { authMiddleware } from '@/features/auth/api/middleware';
import { apiFetch, apiFetchFile } from '@/lib/api.server';
import type { AvailabilitiesResponse, ImportPreviewResult, UserAvailability } from './types';

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const availabilityFiltersSchema = z.object({
  startDate: dateSchema,
  endDate: dateSchema,
  storeId: z.string().min(1).optional(),
  search: z.string().optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(100).optional()
});

/** Weekly availability matrix (includes staff who have not submitted, with `slots: []`). */
export const getAvailabilities = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(availabilityFiltersSchema)
  .handler(({ data }) => {
    const { page = 1, limit = 20, ...filters } = data;
    return apiFetch<AvailabilitiesResponse>('/availabilities', {
      query: { ...filters, limit, offset: (page - 1) * limit }
    });
  });

/** Excel template for the week, returned base64-encoded (the JWT can't be sent by a plain link). */
export const exportAvailabilityTemplate = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(availabilityFiltersSchema.omit({ search: true, page: true, limit: true }))
  .handler(({ data }) => apiFetchFile('/availabilities/export-template', data));

/** Validates an uploaded .xlsx against the week; nothing is saved until `bulk-sync`. */
export const importAvailabilityPreview = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator((data: unknown) => {
    if (!(data instanceof FormData)) throw new Error('Dữ liệu không hợp lệ.');
    return data;
  })
  .handler(({ data }) =>
    apiFetch<ImportPreviewResult>('/availabilities/import-preview', { method: 'POST', body: data })
  );

const bulkSyncSchema = z.object({
  startDate: dateSchema,
  endDate: dateSchema,
  items: z.array(
    z.object({
      userId: z.string().min(1),
      slots: z.array(
        z.object({
          workDate: dateSchema,
          period: z.enum(['MORNING', 'AFTERNOON', 'EVENING'])
        })
      )
    })
  )
});

/** Replaces the week's slots of each listed user (`slots: []` clears them). */
export const bulkSyncAvailabilities = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(bulkSyncSchema)
  .handler(({ data }) =>
    apiFetch<UserAvailability[]>('/availabilities/bulk-sync', { method: 'PUT', body: data })
  );

/** Stores for the branch filter (the backend caps a page at 100). */
export const getStoreOptions = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(() =>
    apiFetch<{ items: { id: string; name: string }[] }>('/stores', {
      query: { limit: 100, offset: 0 }
    }).then((res) => res.items.map(({ id, name }) => ({ id, name })))
  );
