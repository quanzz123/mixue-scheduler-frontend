import { mutationOptions } from '@tanstack/react-query';
import { scheduleKeys } from './queries';
import {
  autoGenerateBulkSchedules,
  autoGenerateSchedules,
  bulkSyncSchedules,
  exportAllSchedules,
  exportStoreSchedules,
  publishSchedules
} from './service';
import type {
  AutoGenerateBulkSchedulesValues,
  AutoGenerateSchedulesValues,
  PublishSchedulesValues,
  ScheduleFilters,
  SyncSchedulesValues
} from './types';

type Context = { client: { invalidateQueries: (filters: object) => unknown } };

export const bulkSyncSchedulesMutation = mutationOptions({
  mutationFn: (data: SyncSchedulesValues) => bulkSyncSchedules({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context: Context) =>
    context.client.invalidateQueries({ queryKey: scheduleKeys.all })
});

export const publishSchedulesMutation = mutationOptions({
  mutationFn: (data: PublishSchedulesValues) => publishSchedules({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context: Context) =>
    context.client.invalidateQueries({ queryKey: scheduleKeys.all })
});

export const autoGenerateSchedulesMutation = mutationOptions({
  mutationFn: (data: AutoGenerateSchedulesValues) => autoGenerateSchedules({ data })
});

export const autoGenerateBulkSchedulesMutation = mutationOptions({
  mutationFn: (data: AutoGenerateBulkSchedulesValues) => autoGenerateBulkSchedules({ data })
});

function base64ToXlsxBlob(base64: string) {
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

/** Downloads the exported schedules `.xlsx` file and returns it as a Blob. */
export const exportAllSchedulesMutation = mutationOptions({
  mutationFn: async (filters: ScheduleFilters) =>
    base64ToXlsxBlob(await exportAllSchedules({ data: filters }))
});

/** Downloads a single store's exported schedules `.xlsx` file as a Blob. */
export const exportStoreSchedulesMutation = mutationOptions({
  mutationFn: async (filters: ScheduleFilters & { storeId: string }) =>
    base64ToXlsxBlob(await exportStoreSchedules({ data: filters }))
});
