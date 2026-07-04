import { z } from 'zod'

const PASSWORD_REGEX = /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/

export const createUserSchema = z.object({
  cpf: z.string().min(1, 'CPF is required').max(14),
  matricula: z.string().min(1, 'Matrícula is required').max(10),
  fullName: z.string().min(1, 'Full name is required').max(60),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20),
  email: z.string().email('Invalid email address').max(80),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .max(32)
    .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase and a number or special character'),
  role: z.enum(['STUDENT', 'PROFESSOR', 'STAFF']),
  phone: z.string().max(13).optional().or(z.literal('')),
})

export type CreateUserFormData = z.infer<typeof createUserSchema>

// Editing never touches the password here — the reset-password flow owns it.
export const updateUserSchema = createUserSchema.omit({ password: true })

export type UpdateUserFormData = z.infer<typeof updateUserSchema>
