import { router, protectedProcedure } from '../trpc';
import { db } from '@/db';
import { siteSettings } from '@/db/schema';
import { siteSettingsSchema } from '@/lib/site/settings';
import { readSiteSettings, revalidateSite } from '@/lib/site/data';

export const siteRouter = router({
  getSettings: protectedProcedure.query(({ ctx }) => readSiteSettings(ctx.tenantId)),

  updateSettings: protectedProcedure.input(siteSettingsSchema).mutation(async ({ input, ctx }) => {
    await db
      .insert(siteSettings)
      .values({ tenantId: ctx.tenantId, data: input, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.tenantId,
        set: { data: input, updatedAt: new Date() },
      });
    revalidateSite(ctx.tenantId, 'settings');
    return input;
  }),
});
