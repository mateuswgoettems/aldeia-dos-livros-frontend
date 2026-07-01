import { z } from 'zod'

const PASSWORD_REGEX = /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/

const passwordField = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .max(32)
  .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase and a number or special character')

export const createOperatorSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(60),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20),
  email: z.string().email('Invalid email address').max(80),
  password: passwordField,
})

export const updateOperatorSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(60).optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20).optional(),
  email: z.string().email('Invalid email address').max(80).optional(),
  password: passwordField.optional().or(z.literal('')),
})

export type CreateOperatorFormData = z.infer<typeof createOperatorSchema>
export type UpdateOperatorFormData = z.infer<typeof updateOperatorSchema>
