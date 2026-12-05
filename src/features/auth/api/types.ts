export type Role = 'ADMIN' | 'SHIFT_LEADER' | 'PART_TIME';

/** The signed-in user, as stored in the session cookie and exposed to routes. */
export type SessionUser = {
  id: string;
  name: string;
  phone: string;
  role: Role;
};

/** Server functions return expected failures (wrong password) as data. */
export type AuthResult = { user: SessionUser; error?: never } | { user?: never; error: string };

/** `GET /auth/me` response (fields beyond these are ignored). */
export type BackendUser = {
  id: string;
  fullName: string;
  phone: string;
  role: Role;
};
