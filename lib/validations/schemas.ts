import { z } from 'zod'
import en from '@/lib/locale/en'

export const loginSchema = z.object({
  phone: z
    .string()
    .min(10, en['phone-format'])
    .nonempty('Phone number cannot be empty'),
  password: z
    .string()
    .nonempty('Password cannot be empty')
})
