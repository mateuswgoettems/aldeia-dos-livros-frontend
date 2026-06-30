import { z } from 'zod'

export const loanSchema = z.object({
  userId: z.number().positive(),
  copyId: z.number().positive(),
  expectedReturnDate: z.string().min(1, 'Expected return date is required'),
})

export type LoanFormValues = z.infer<typeof loanSchema>
