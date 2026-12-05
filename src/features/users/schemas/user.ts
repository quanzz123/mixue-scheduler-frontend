import * as z from 'zod';

const baseFields = {
  fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự'),
  phone: z.string().trim().min(1, 'Nhập số điện thoại'),
  role: z.enum(['ADMIN', 'SHIFT_LEADER', 'PART_TIME'], { message: 'Chọn vai trò' }),
  maxHoursPerWeek: z
    .number()
    .int('Phải là số nguyên')
    .min(4, 'Tối thiểu 4 giờ/tuần')
    .max(168, 'Tối đa 168 giờ/tuần')
    .optional()
};

/** Create: the backend requires an initial password (≥ 8 characters). */
export const createUserSchema = z.object({
  ...baseFields,
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự')
});

/** Update: the backend rejects `password` (and any non-DTO field) on PATCH. */
export const updateUserSchema = z.object(baseFields);

export const userSchema = createUserSchema;

export type UserFormValues = z.infer<typeof createUserSchema>;
export type UpdateUserValues = z.infer<typeof updateUserSchema>;

/** `PATCH /users/:id/reset-password` takes only `newPassword` (≥ 8 characters). */
export const resetPasswordSchema = z.object({
  newPassword: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự')
});

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
