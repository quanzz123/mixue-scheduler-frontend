import * as z from 'zod';

/** Mirrors the backend's `CreateStoreDto` validation. */
export const storeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên cửa hàng')
    .max(150, 'Tên cửa hàng tối đa 150 ký tự'),
  address: z.string().trim().min(1, 'Vui lòng nhập địa chỉ').max(255, 'Địa chỉ tối đa 255 ký tự'),
  staffPerShift: z
    .number({ error: 'Nhập số nhân sự mỗi ca' })
    .int('Phải là số nguyên')
    .min(1, 'Tối thiểu 1 nhân sự/ca')
    .max(20, 'Tối đa 20 nhân sự/ca')
});

export type StoreFormValues = z.infer<typeof storeFormSchema>;
