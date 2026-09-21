import { z } from 'zod'

// The operator is taken from the authenticated session by the API, so the
// form neither collects nor sends it.
export const loanSchema = z.object({
  copyId: z.number().int().positive(),
  userId: z.number().int().positive(),
  expectedReturnDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
    .refine((val) => new Date(val) > new Date(), {
      message: 'Return date must be in the future',
    }),
})

export type LoanFormValues = z.infer<typeof loanSchema>
