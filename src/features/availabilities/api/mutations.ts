import { mutationOptions } from '@tanstack/react-query';
import { availabilityKeys } from './queries';
import {
  bulkSyncAvailabilities,
  exportAvailabilityTemplate,
  importAvailabilityPreview
} from './service';
import type { AvailabilityFilters, BulkSyncValues } from './types';

/** Downloads the weekly .xlsx template and returns it as a Blob. */
export const exportTemplateMutation = mutationOptions({
  mutationFn: async (filters: Omit<AvailabilityFilters, 'search'>) => {
    const base64 = await exportAvailabilityTemplate({ data: filters });
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    return new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }
});

/** Uploads the filled template and returns the validation preview. */
export const importPreviewMutation = mutationOptions({
  mutationFn: (values: { file: File; startDate: string; endDate: string }) => {
    const formData = new FormData();
    formData.append('file', values.file);
    formData.append('startDate', values.startDate);
    formData.append('endDate', values.endDate);
    return importAvailabilityPreview({ data: formData });
  }
});

/** Saves the edited matrix; refreshes the weekly list afterwards. */
export const bulkSyncMutation = mutationOptions({
  mutationFn: (data: BulkSyncValues) => bulkSyncAvailabilities({ data }),
  onSuccess: (_data, _variables, _onMutateResult, context) =>
    context.client.invalidateQueries({ queryKey: availabilityKeys.all })
});
