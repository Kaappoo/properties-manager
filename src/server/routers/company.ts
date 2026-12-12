import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '@/db';
import { companies, insertCompanySchema } from '@/db/schema';
import { and, desc, eq } from 'drizzle-orm';
import { revalidateSite } from '@/lib/site/data';

export const companyRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db
      .select()
      .from(companies)
      .where(eq(companies.tenantId, ctx.tenantId))
      .orderBy(desc(companies.createdAt));
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const [company] = await db
        .select()
        .from(companies)
        .where(and(
          eq(companies.id, input.id),
          eq(companies.tenantId, ctx.tenantId),
        ))
        .limit(1);
      return company || null;
    }),

  create: protectedProcedure
    .input(insertCompanySchema.omit({ id: true, createdAt: true, tenantId: true }))
    .mutation(async ({ input, ctx }) => {
      const [newCompany] = await db
        .insert(companies)
        .values({
          ...input,
          tenantId: ctx.tenantId,
        })
        .returning();
      return newCompany;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      data: insertCompanySchema.omit({ id: true, createdAt: true, tenantId: true }).partial()
    }))
    .mutation(async ({ input, ctx }) => {
      const [updatedCompany] = await db
        .update(companies)
        .set(input.data)
        .where(and(
          eq(companies.id, input.id),
          eq(companies.tenantId, ctx.tenantId),
        ))
        .returning();
      revalidateSite(ctx.tenantId, 'properties'); // builder names appear on the site
      return updatedCompany;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await db.delete(companies).where(and(
        eq(companies.id, input.id),
        eq(companies.tenantId, ctx.tenantId),
      ));
      return { success: true };
    }),
});

