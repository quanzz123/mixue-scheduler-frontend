import { mutationOptions } from '@tanstack/react-query';
import { scheduleKeys } from './queries';
import {
  autoGenerateBulkSchedules,
  autoGenerateSchedules,
  bulkSyncSchedules,
  publishSchedules
} from './service';
import type {
  AutoGenerateBulkSchedulesValues,
  AutoGenerateSchedulesValues,
  PublishSchedulesValues,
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
