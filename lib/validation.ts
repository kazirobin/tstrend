import { z } from "zod";
import {
  CATEGORY_SLUGS,
  MAX_ITEM_QUANTITY,
  ORDER_STATUSES,
  PAYMENT_METHODS,
} from "./catalog";

const imageRefSchema = z
  .string()
  .trim()
  .min(1, "Add at least one product photo.")
  .max(700, "The image link is too long.")
  .refine(
    (value) => value.startsWith("/") || /^https?:\/\//i.test(value),
    "Use a local image path or a full http(s) link.",
  );

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2, "Enter a product name.").max(120),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Enter a URL slug.")
      .max(140)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and single hyphens."),
    category: z.enum(CATEGORY_SLUGS),
    description: z
      .string()
      .trim()
      .min(20, "Write at least one short sentence for the description.")
      .max(3000),
    details: z.array(z.string().trim().min(1).max(300)).max(12),
    price: z.number().int().min(100, "The price must be at least $1.").max(5_000_000),
    compareAtPrice: z.number().int().min(100).max(5_000_000).nullable(),
    images: z.array(imageRefSchema).min(1, "Add at least one product photo.").max(8),
    colors: z.array(z.string().trim().min(1).max(40)).min(1, "Add at least one colour.").max(12),
    sizes: z.array(z.string().trim().min(1).max(20)).min(1, "Add at least one size.").max(12),
    badge: z.string().trim().max(40).nullable(),
    stock: z.number().int().min(0, "Stock cannot be negative.").max(100_000),
    featured: z.boolean(),
    active: z.boolean(),
  })
  .refine((product) => product.compareAtPrice === null || product.compareAtPrice > product.price, {
    message: "The compare-at price must be higher than the price.",
    path: ["compareAtPrice"],
  });

export const checkoutItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY),
  size: z.string().trim().min(1).max(20),
  color: z.string().trim().min(1).max(40),
});

export const orderInputSchema = z.object({
  customer: z.object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(100),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(160)
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."),
    phone: z.string().trim().min(5, "Enter a phone number.").max(30),
    address: z.string().trim().min(5, "Enter your street address.").max(200),
    city: z.string().trim().min(2, "Enter your city.").max(100),
    postalCode: z.string().trim().min(2, "Enter your postal code.").max(20),
    country: z.string().trim().min(2, "Enter your country.").max(80),
    note: z.string().trim().max(500).default(""),
  }),
  items: z.array(checkoutItemSchema).min(1, "Your bag is empty.").max(30),
  paymentMethod: z.enum(PAYMENT_METHODS),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export type ProductInputSchema = z.infer<typeof productInputSchema>;
export type OrderInputSchema = z.infer<typeof orderInputSchema>;

export function firstIssueMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the details and try again.";
}
