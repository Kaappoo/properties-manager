import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '@/db';
import { leads, properties } from '@/db/schema';
import { LEAD_STATUSES } from '@/lib/site/constants';
import { desc, eq } from 'drizzle-orm';

export const leadRouter = router({
  list: protectedProcedure.query(() =>
    db
      .select({
        id: leads.id,
        name: leads.name,
        phone: leads.phone,
        email: leads.email,
        message: leads.message,
        source: leads.source,
        status: leads.status,
        createdAt: leads.createdAt,
        propertyId: leads.propertyId,
        propertyTitle: properties.title,
      })
      .from(leads)
      .leftJoin(properties, eq(leads.propertyId, properties.id))
      .orderBy(desc(leads.createdAt))
  ),

  setStatus: protectedProcedure
    .input(z.object({ id: z.string(), status: z.enum(LEAD_STATUSES) }))
    .mutation(async ({ input }) => {
      await db.update(leads).set({ status: input.status }).where(eq(leads.id, input.id));
      return { success: true };
    }),

  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(async ({ input }) => {
    await db.delete(leads).where(eq(leads.id, input.id));
    return { success: true };
  }),
});
