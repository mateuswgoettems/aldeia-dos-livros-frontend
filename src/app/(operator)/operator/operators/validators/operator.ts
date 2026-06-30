import { z } from 'zod'

export const createOperatorSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const updateOperatorSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
})

export type CreateOperatorFormData = z.infer<typeof createOperatorSchema>
export type UpdateOperatorFormData = z.infer<typeof updateOperatorSchema>
