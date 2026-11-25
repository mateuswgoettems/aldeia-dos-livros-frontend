import { z } from 'zod'

// The operator is taken from the authenticated session by the API, so the
// form neither collects nor sends it.
const localToday = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const loanSchema = z.object({
  copyId: z.number().int().positive(),
  userId: z.number().int().positive(),
  expectedReturnDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
    // Compare as local YYYY-MM-DD strings: new Date('YYYY-MM-DD') is UTC midnight.
    .refine((val) => val > localToday(), {
      message: 'Return date must be in the future',
    }),
})

export type LoanFormValues = z.infer<typeof loanSchema>
