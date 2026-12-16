import { z } from "zod";

export const loginSchema = z
  .object({
    identifier: z.string().trim().min(3).max(254),
    password: z.string().min(1).max(128),
  })
  .strict();

export const registerSchema = z
  .object({
    username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
    email: z.string().trim().email().max(254),
    password: z
      .string()
      .min(8)
      .max(72)
      .refine((value) => Buffer.byteLength(value, "utf8") <= 72),
    phone: z.string().trim().max(32).optional().or(z.literal("")),
    city: z.string().trim().max(100).optional().or(z.literal("")),
    country: z.string().trim().min(2).max(100).optional().or(z.literal("")),
  })
  .strict();
