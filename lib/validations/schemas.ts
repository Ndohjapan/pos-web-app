import { z } from "zod";
import en from "@/lib/locale/en";

export const loginSchema = z.object({
  phone: z.string().min(10, en["phone-format"]).nonempty(en["phone-required"]),
  password: z.string().nonempty(en["password-required"]),
});

export const categorySchema = z.object({
  name: z.string().nonempty(en["category-name-required"]),
});

export const foodSchema = z.object({
  name: z.string().min(1, en["food-name-required"]).nonempty(),
  category: z.object({
    name: z.string().min(1, en["category-name-required"]).nonempty(),
    _id: z
      .string()
      .regex(/^[a-f\d]{24}$/i, en["id-required"])
      .nonempty(),
  }),
  quantity: z.number().int().positive(en["quantity-format"]),
  price: z.number().positive(en["price-format"]),
  image: z.string().url(en["url-format"]).nonempty(),
});

export const foodUpdateSchema = z.object({
  quantity: z.number().int().positive(en["quantity-format"]).optional(),
  price: z.number().positive(en["price-format"]).optional(),
  inStock: z.boolean().optional(),
  id: z
    .string()
    .regex(/^[a-f\d]{24}$/i, en["id-required"])
    .nonempty(),
});
