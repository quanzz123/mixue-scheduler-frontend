import { mutationOptions } from '@tanstack/react-query';
import type { StoreFormValues } from '../schemas/store';
import type { SyncStoreStaffValues } from '../schemas/store-staff';
import { storeKeys } from './queries';
import {
  createStore,
  deleteStore,
  syncStoreShiftRequirements,
  syncStoreStaff,
  updateStore
} from './service';
import type { ShiftPeriod } from './types';

type Context = { client: { invalidateQueries: (filters: object) => unknown } };

const invalidateStores = (context: Context) =>
  context.client.invalidateQueries({ queryKey: storeKeys.all });

export const createStoreMutation = mutationOptions({
  mutationFn: (data: StoreFormValues) => createStore({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context) => invalidateStores(context)
});

export const updateStoreMutation = mutationOptions({
  mutationFn: (data: { id: string; values: StoreFormValues }) => updateStore({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context) => invalidateStores(context)
});

export const deleteStoreMutation = mutationOptions({
  mutationFn: (id: string) => deleteStore({ data: id }),
  onSuccess: (_data, _variables, _onMutateResult, context) => invalidateStores(context)
});

// Assigning staff changes the store's staff list and `staffCount` (store keys) and each
// user's `stores` field. The users key is spelled out because features can't import each other.
export const syncStoreStaffMutation = mutationOptions({
  mutationFn: (data: { storeId: string; values: SyncStoreStaffValues }) => syncStoreStaff({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context) =>
    Promise.all([
      invalidateStores(context),
      context.client.invalidateQueries({ queryKey: ['users'] })
    ])
});

export const syncStoreShiftRequirementsMutation = mutationOptions({
  mutationFn: (data: {
    storeId: string;
    items: Array<{ dayOfWeek: number; period: ShiftPeriod; requiredStaff: number }>;
  }) => syncStoreShiftRequirements({ data }),
  onSuccess: (_data, variables, _onMutateResult, context) =>
    context.client.invalidateQueries({
      queryKey: storeKeys.shiftRequirements(variables.storeId)
    })
});
