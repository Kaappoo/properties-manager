import { initTRPC, TRPCError } from '@trpc/server';
import { ZodError } from 'zod';
import { Context } from './context';

/**
 * Initialization of tRPC backend
 * Should be done only once per app!
 */
const t = initTRPC.context<Context>().create({
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

/**
 * Middleware to ensure a tenant has been resolved from the request
 */
const isTenantResolved = t.middleware(({ ctx, next }) => {
  if (!ctx.tenantId) {
    throw new TRPCError({ code: 'BAD_REQUEST', message: 'Tenant not resolved' });
  }
  return next({
    ctx: {
      ...ctx,
      tenantId: ctx.tenantId as string,
    },
  });
});

/**
 * Middleware to check if the user is authenticated
 */
const isAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  // A session from one tenant must not act on another tenant's data.
  if (ctx.session.user.tenantId && ctx.session.user.tenantId !== ctx.tenantId) {
    throw new TRPCError({ code: 'FORBIDDEN' });
  }
  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  });
});

const isAdmin = t.middleware(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  if (ctx.session.user.tenantId && ctx.session.user.tenantId !== ctx.tenantId) {
    throw new TRPCError({ code: 'FORBIDDEN' });
  }
  if (!ctx.session.user.isAdminn) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  });
});

/**
 * Export reusable router and procedure helpers
 * that can be used throughout the router
 */
export const router = t.router;
export const publicProcedure = t.procedure.use(isTenantResolved);
export const protectedProcedure = t.procedure.use(isTenantResolved).use(isAuthed);
export const adminProcedure = t.procedure.use(isTenantResolved).use(isAdmin);
export const middleware = t.middleware;

