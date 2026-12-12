import { z } from 'zod';
import { router, protectedProcedure, publicProcedure } from '../trpc';
import { db } from '@/db';
import { properties, insertPropertySchema, users, companies } from '@/db/schema';
import { and, desc, eq, isNull } from 'drizzle-orm';

export const propertyRouter = router({
  listPublic: publicProcedure.query(async ({ ctx }) => {
    return await db
      .select({
        id: properties.id,
        title: properties.title,
        description: properties.description,
        type: properties.type,
        price: properties.price,
        bedrooms: properties.bedrooms,
        bathrooms: properties.bathrooms,
        parkingSpots: properties.parkingSpots,
        area: properties.area,
        address: properties.address,
        image: properties.image,
        status: properties.status,
        condition: properties.condition,
        highlights: properties.highlights,
        floor: properties.floor,
        condoFee: properties.condoFee,
        soldAt: properties.soldAt,
        deactivatedAt: properties.deactivatedAt,
        createdAt: properties.createdAt,
        companyName: companies.name,
      })
      .from(properties)
      .leftJoin(companies, eq(properties.companyId, companies.id))
      .where(and(
        eq(properties.tenantId, ctx.tenantId),
        isNull(properties.deactivatedAt),
      ))
      .orderBy(desc(properties.createdAt));
  }),

  list: protectedProcedure.query(async ({ ctx }) => {
    return await db
      .select({
        id: properties.id,
        title: properties.title,
        description: properties.description,
        type: properties.type,
        price: properties.price,
        bedrooms: properties.bedrooms,
        bathrooms: properties.bathrooms,
        parkingSpots: properties.parkingSpots,
        area: properties.area,
        address: properties.address,
        image: properties.image,
        status: properties.status,
        condition: properties.condition,
        highlights: properties.highlights,
        floor: properties.floor,
        condoFee: properties.condoFee,

        soldAt: properties.soldAt,
        deactivatedAt: properties.deactivatedAt,
        createdAt: properties.createdAt,
        addedBy: users.name,
        companyName: companies.name,
      })
      .from(properties)
      .leftJoin(users, eq(properties.addedBy, users.id))
      .leftJoin(companies, eq(properties.companyId, companies.id))
      .where(eq(properties.tenantId, ctx.tenantId))
      .orderBy(desc(properties.createdAt));
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const [property] = await db
        .select({
          property: properties,
          addedBy: users.name,
          company: {
            id: companies.id,
            name: companies.name,
            logo: companies.logo,
            website: companies.website,
          },
        })
        .from(properties)
        .where(and(
          eq(properties.id, input.id),
          eq(properties.tenantId, ctx.tenantId),
        ))
        .leftJoin(users, eq(properties.addedBy, users.id))
        .leftJoin(companies, eq(properties.companyId, companies.id));
      
      if (!property) return null;
      
      return {
        ...property.property,
        addedBy: property.addedBy,
        company: property.company?.id ? property.company : null,
      };
    }),

  create: protectedProcedure
    .input(insertPropertySchema.omit({ id: true, createdAt: true, addedBy: true, tenantId: true }))
    .mutation(async ({ input, ctx }) => {
      const [newProperty] = await db
        .insert(properties)
        .values({
          ...input,
          addedBy: ctx.session.user.id,
          tenantId: ctx.tenantId,
        })
        .returning();
      return newProperty;
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      data: insertPropertySchema.omit({ id: true, createdAt: true, addedBy: true, tenantId: true }).partial()
    }))
    .mutation(async ({ input, ctx }) => {
      const [updatedProperty] = await db
        .update(properties)
        .set(input.data)
        .where(and(
          eq(properties.id, input.id),
          eq(properties.tenantId, ctx.tenantId),
        ))
        .returning();
      return updatedProperty;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await db.delete(properties).where(and(
        eq(properties.id, input.id),
        eq(properties.tenantId, ctx.tenantId),
      ));
      return { success: true };
    }),
});

