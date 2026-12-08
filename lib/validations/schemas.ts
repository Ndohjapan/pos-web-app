import { z } from "zod";
import en from "@/lib/locale/en";
import { CANONICAL_BRANCHES } from "@/lib/constants/branches";

// A store id the business actually has (e.g. "restaurant", "walk-in-store").
const branchIdSchema = z
  .string()
  .refine((id) => CANONICAL_BRANCHES.some((b) => b.branchId === id), {
    message: "Select a valid store",
  });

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

// "all" for the all-time total, or a month as YYYY-MM.
export const orderTotalsPeriodSchema = z
  .string()
  .regex(/^(all|\d{4}-(0[1-9]|1[0-2]))$/, "Use 'all' or a month as YYYY-MM");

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

export const expensesSchema = z.array(
  z.object({
    name: z.string().nonempty(),
    amount: z.number().positive(),
    description: z.string().optional(),
    branchId: branchIdSchema,
    paymentMethod: z.enum(['Cash', 'Transfer', 'Card', 'Other']),
    dateCreated: z.coerce.date()
  })
);

export const expensesUpdateSchema = z.object({
  name: z.string().optional(),
  amount: z.number().positive(en["price-format"]).optional(),
  description: z.string().optional(),
  branchId: branchIdSchema.optional(),
  paymentMethod: z.enum(['Cash', 'Transfer', 'Card', 'Other']).optional(),
  dateCreated: z.coerce.date().optional(),
  id: z
    .string()
    .regex(/^[a-f\d]{24}$/i, en["id-required"])
    .nonempty(),
});

export const expensesGetSchema = z.object({
  date: z.coerce.date().optional(),
  search: z.string().optional(),
  summary: z.coerce.date().optional(),
});

export const purchasesSchema = z.array(
  z.object({
    name: z.string().nonempty(),
    quantity: z.number().positive(),
    unitPrice: z.number().positive(),
    totalAmount: z.number().positive(),
    branchId: branchIdSchema,
    paymentMethod: z.enum(['Cash', 'Transfer', 'Card', 'Other']),
    dateCreated: z.coerce.date()
  })
);

export const purchasesUpdateSchema = z.object({
  name: z.string().optional(),
  quantity: z.number().positive(en["price-format"]).optional(),
  unitPrice: z.number().positive(en["price-format"]).optional(),
  totalAmount: z.number().positive(en["price-format"]).optional(),
  branchId: branchIdSchema.optional(),
  paymentMethod: z.enum(['Cash', 'Transfer', 'Card', 'Other']).optional(),
  dateCreated: z.coerce.date().optional(),
  id: z
    .string()
    .regex(/^[a-f\d]{24}$/i, en["id-required"])
    .nonempty(),
});

export const purchasesGetSchema = z.object({
  date: z.coerce.date().optional(),
  search: z.string().optional(),
  summary: z.coerce.date().optional(),
});
