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

export const orderSchema = z.object({
  date: z.coerce.date().optional(),
  food: z.coerce.boolean().optional(),
  search: z.string().optional(),
  summary: z.string().optional(),
  page: z.number().positive().optional(),
  limit: z.number().positive().optional(),
});

export const orderDetailsSchema = z.array(
  z.object({
    orderId: z.string().nonempty(),
    groups: z.array(
      z.array(
        z.object({
          foodName: z.string().nonempty(),
          quantity: z.number().int().positive(),
          price: z.number().positive(),
          foodId: z.string().nonempty(),
          amount: z.number().positive(),
        })
      )
    ),
    paymentMethod: z.string().nonempty(),
    total: z.number().positive(),
    datetime: z.coerce.date(),
  })
);