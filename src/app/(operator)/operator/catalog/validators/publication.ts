import { z } from 'zod'

export const publicationSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title must be 100 characters or fewer'),
  publicationYear: z
    .number()
    .int('Year must be a whole number')
    .min(1000, 'Year must be 1000 or later')
    .max(new Date().getFullYear() + 1, 'Year cannot be in the future'),
  isbn: z
    .string()
    .regex(/^(?:\d[- ]?){9}[\dX]$|^(?:\d[- ]?){13}$/, 'Invalid ISBN')
    .optional()
    .or(z.literal('')),
  publisher: z.string().max(50).optional().or(z.literal('')),
  edition: z.string().max(10).optional().or(z.literal('')),
  publicationTypeId: z
    .number()
    .int()
    .positive('Publication type is required'),
})

export type PublicationFormValues = z.infer<typeof publicationSchema>
