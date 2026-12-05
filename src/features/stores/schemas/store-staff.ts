import * as z from 'zod';

/** Body of `PUT /stores/:storeId/staff`: the full set of staff for the store (may be empty). */
export const syncStoreStaffSchema = z.object({
  items: z.array(z.object({ userId: z.string().min(1), isPrimary: z.boolean().optional() }))
});

export type SyncStoreStaffValues = z.infer<typeof syncStoreStaffSchema>;
