import { z } from 'zod'
import en from '@/lib/locale/en'

export const loginSchema = z.object({
  phone: z
    .string()
    .min(10, en['phone-format'])
    .nonempty(en['phone-required']),
  password: z
    .string()
    .nonempty(en['password-required'])
})

export const categorySchema = z.object({
  name: z
    .string()
    .nonempty(en['category-name-required'])
})