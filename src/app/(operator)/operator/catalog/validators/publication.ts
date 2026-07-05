import { z } from 'zod'

export const publicationSchema = z.object({
  title: z
    .string()
    .min(1, 'Título é obrigatório')
    .max(100, 'Título deve ter no máximo 100 caracteres'),
  publicationYear: z
    .number()
    .int('Ano deve ser um número inteiro')
    .min(1000, 'Ano inválido')
    .max(new Date().getFullYear() + 1, 'Ano não pode ser no futuro'),
  isbn: z
    .string()
    .regex(/^(?:\d[- ]?){9}[\dX]$|^(?:\d[- ]?){13}$/, 'ISBN inválido')
    .optional()
    .or(z.literal('')),
  publisher: z.string().max(50).optional().or(z.literal('')),
  edition: z.string().max(10).optional().or(z.literal('')),
  publicationTypeId: z
    .number()
    .int()
    .positive('Tipo de publicação é obrigatório'),
})

export type PublicationFormValues = z.infer<typeof publicationSchema>
