import { router, protectedProcedure } from '../trpc';
import { db } from '@/db';
import { siteSettings } from '@/db/schema';
import { siteSettingsSchema } from '@/lib/site/settings';
import { readSiteSettings, revalidateSite, SITE_ID } from '@/lib/site/data';

export const siteRouter = router({
  getSettings: protectedProcedure.query(() => readSiteSettings()),

  updateSettings: protectedProcedure.input(siteSettingsSchema).mutation(async ({ input }) => {
    await db
      .insert(siteSettings)
      .values({ id: SITE_ID, data: input, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: { data: input, updatedAt: new Date() },
      });
    revalidateSite('settings');
    return input;
  }),
});
