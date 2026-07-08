import { z } from 'zod'

export const returnSchema = z.object({
  loanId: z.number().positive(),
  operatorId: z.number(),
})

export type ReturnFormValues = z.infer<typeof returnSchema>
