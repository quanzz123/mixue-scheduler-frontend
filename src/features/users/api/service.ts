// ============================================================
// User Service — Data Access Layer
// ============================================================
// Talks to the Mixue Scheduler backend (`/users`, see fe-integration.md) from
// TanStack Start server functions, so the JWT never reaches the browser.
// authMiddleware rejects signed-out callers before the backend is called.
// ============================================================

import { createServerFn } from '@tanstack/react-start';
import * as z from 'zod';
import { authMiddleware } from '@/features/auth/api/middleware';
import { apiFetch } from '@/lib/api.server';
import { createUserSchema, resetPasswordSchema, updateUserSchema } from '../schemas/user';
import type { User, UsersResponse } from './types';

const userFiltersSchema = z.object({
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(100).optional(),
  role: z.enum(['ADMIN', 'SHIFT_LEADER', 'PART_TIME']).optional(),
  search: z.string().optional(),
  isActive: z.boolean().optional()
});

const idSchema = z.string().min(1);

export const getUsers = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(userFiltersSchema)
  .handler(({ data }) => {
    const { page = 1, limit = 10, ...filters } = data;
    return apiFetch<UsersResponse>('/users', {
      query: { ...filters, limit, offset: (page - 1) * limit }
    });
  });

export const createUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(createUserSchema)
  .handler(({ data }) => apiFetch<User>('/users', { method: 'POST', body: data }));

export const updateUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ id: idSchema, values: updateUserSchema }))
  .handler(({ data }) =>
    apiFetch<User>(`/users/${data.id}`, { method: 'PATCH', body: data.values })
  );

export const setUserActive = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ id: idSchema, active: z.boolean() }))
  .handler(({ data }) =>
    apiFetch<User>(`/users/${data.id}/${data.active ? 'activate' : 'deactivate'}`, {
      method: 'PATCH'
    })
  );

export const deleteUser = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(idSchema)
  .handler(async ({ data: id }) => {
    await apiFetch<unknown>(`/users/${id}`, { method: 'DELETE' });
    return { id };
  });

export const resetUserPassword = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(z.object({ id: idSchema, values: resetPasswordSchema }))
  .handler(({ data }) =>
    apiFetch<User>(`/users/${data.id}/reset-password`, { method: 'PATCH', body: data.values })
  );
