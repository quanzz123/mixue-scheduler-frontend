import { mutationOptions } from '@tanstack/react-query';
import { createUser, updateUser, deleteUser, setUserActive, resetUserPassword } from './service';
import { userKeys } from './queries';
import type { ResetPasswordValues, UpdateUserValues, UserFormValues } from '../schemas/user';

const invalidateUsers = (context: { client: { invalidateQueries: (f: object) => unknown } }) =>
  context.client.invalidateQueries({ queryKey: userKeys.all });

export const createUserMutation = mutationOptions({
  mutationFn: (data: UserFormValues) => createUser({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context) => invalidateUsers(context)
});

export const updateUserMutation = mutationOptions({
  mutationFn: (data: { id: string; values: UpdateUserValues }) => updateUser({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context) => invalidateUsers(context)
});

export const setUserActiveMutation = mutationOptions({
  mutationFn: (data: { id: string; active: boolean }) => setUserActive({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context) => invalidateUsers(context)
});

export const deleteUserMutation = mutationOptions({
  mutationFn: (id: string) => deleteUser({ data: id }),
  onSuccess: (_data, _variables, _onMutateResult, context) => invalidateUsers(context)
});

// A password change doesn't alter anything the list shows, so no invalidation.
export const resetPasswordMutation = mutationOptions({
  mutationFn: (data: { id: string; values: ResetPasswordValues }) => resetUserPassword({ data })
});
