import { z } from "zod";

const dateString = z.iso.date();

export const hotelSearchSchema = z
  .object({
    city: z.string().trim().min(1).max(100).optional(),
    category: z.enum(["budget", "midrange", "luxury", "guesthouse", "resort"]).optional(),
    checkIn: dateString.optional(),
    checkOut: dateString.optional(),
    guests: z.coerce.number().int().min(1).max(30).default(1),
    rooms: z.coerce.number().int().min(1).max(10).default(1),
    minPrice: z.coerce.number().min(0).max(10_000_000).optional(),
    maxPrice: z.coerce.number().min(0).max(10_000_000).optional(),
    amenities: z.string().trim().max(500).optional(),
    sort: z.enum(["recommended", "price_asc", "price_desc", "rating"]).default("recommended"),
    page: z.coerce.number().int().min(1).max(100_000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict()
  .superRefine((query, context) => {
    if (Boolean(query.checkIn) !== Boolean(query.checkOut)) {
      context.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: "Check-in and check-out must be provided together.",
      });
    }
    if (query.checkIn && query.checkOut && query.checkOut <= query.checkIn) {
      context.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: "Check-out must be after check-in.",
      });
    }
    if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
      context.addIssue({
        code: "custom",
        path: ["maxPrice"],
        message: "Maximum price must be at least the minimum price.",
      });
    }
  });

export const hotelIdParamsSchema = z.object({
  id: z.uuid(),
});
