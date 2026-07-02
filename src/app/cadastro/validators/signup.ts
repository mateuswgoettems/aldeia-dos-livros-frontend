import { z } from 'zod'

const PASSWORD_REGEX = /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/

export const signupSchema = z
  .object({
    cpf: z.string().min(1, 'Informe o CPF').max(14),
    fullName: z.string().min(1, 'Informe o nome completo').max(60),
    username: z.string().min(3, 'O nome de usuário deve ter pelo menos 3 caracteres').max(20),
    email: z.string().email('Email inválido').max(80),
    password: z.string()
      .min(6, 'A senha deve ter pelo menos 6 caracteres')
      .max(32)
      .regex(PASSWORD_REGEX, 'A senha deve ter maiúscula, minúscula e um número ou caractere especial'),
    confirmPassword: z.string(),
    phone: z.string().max(13).optional().or(z.literal('')),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não conferem',
    path: ['confirmPassword'],
  })

export type SignupFormData = z.infer<typeof signupSchema>
