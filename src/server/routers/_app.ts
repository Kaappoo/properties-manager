import { router } from '../trpc';
import { propertyRouter } from './property';
import { userRouter } from './user';
import { companyRouter } from './company';
import { siteRouter } from './site';
import { leadRouter } from './lead';

export const appRouter = router({
  property: propertyRouter,
  user: userRouter,
  company: companyRouter,
  site: siteRouter,
  lead: leadRouter,
});

// Export type definition of API
export type AppRouter = typeof appRouter;
