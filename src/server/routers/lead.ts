import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '@/db';
import { leads, properties } from '@/db/schema';
import { LEAD_STATUSES } from '@/lib/site/constants';
import { and, desc, eq } from 'drizzle-orm';

export const leadRouter = router({
  list: protectedProcedure.query(({ ctx }) =>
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
      .where(eq(leads.tenantId, ctx.tenantId))
      .orderBy(desc(leads.createdAt))
  ),

  setStatus: protectedProcedure
    .input(z.object({ id: z.string(), status: z.enum(LEAD_STATUSES) }))
    .mutation(async ({ input, ctx }) => {
      await db
        .update(leads)
        .set({ status: input.status })
        .where(and(eq(leads.id, input.id), eq(leads.tenantId, ctx.tenantId)));
      return { success: true };
    }),

  delete: protectedProcedure.input(z.object({ id: z.string() })).mutation(async ({ input, ctx }) => {
    await db.delete(leads).where(and(eq(leads.id, input.id), eq(leads.tenantId, ctx.tenantId)));
    return { success: true };
  }),
});
