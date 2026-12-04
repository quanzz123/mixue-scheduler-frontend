import { createServerFn } from '@tanstack/react-start';
import * as z from 'zod';
import { ApiError, apiFetch } from '@/lib/api.server';
import { getAppSession } from './session.server';
import type { AuthResult, BackendUser, SessionUser } from './types';

const toSessionUser = (user: BackendUser): SessionUser => ({
  id: user.id,
  name: user.fullName,
  phone: user.phone,
  role: user.role
});

/** The signed-in user, or null. Read by the root route's beforeLoad. */
export const getCurrentUser = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SessionUser | null> => {
    const session = await getAppSession();
    return session.user ?? null;
  }
);

export const signInSchema = z.object({
  phone: z.string().trim().min(1, { message: 'Nhập số điện thoại' }),
  password: z.string().min(8, { message: 'Mật khẩu tối thiểu 8 ký tự' })
});

export const signIn = createServerFn({ method: 'POST' })
  .validator(signInSchema)
  .handler(async ({ data }): Promise<AuthResult> => {
    try {
      const { accessToken } = await apiFetch<{ accessToken: string }>('/auth/login', {
        method: 'POST',
        body: data,
        auth: false
      });
      const me = await apiFetch<BackendUser>('/auth/me', { token: accessToken });

      const user = toSessionUser(me);
      const session = await getAppSession();
      session.user = user;
      session.accessToken = accessToken;
      await session.save();
      return { user };
    } catch (error) {
      // Wrong credentials, locked account, validation or network errors are
      // expected failures: show the backend's message instead of crashing.
      if (error instanceof ApiError) return { error: error.message };
      throw error;
    }
  });

export const signOut = createServerFn({ method: 'POST' }).handler(async () => {
  const session = await getAppSession();
  session.destroy();
});
