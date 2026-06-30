import { z } from 'zod'

export const returnSchema = z.object({
  loanId: z.number().positive(),
  returnDate: z.string().min(1, 'Return date is required'),
  operatorId: z.number(),
})

export type ReturnFormValues = z.infer<typeof returnSchema>
