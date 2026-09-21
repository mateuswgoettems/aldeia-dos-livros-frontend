import { z } from 'zod'

// The operator is taken from the authenticated session by the API, so the
// form neither collects nor sends it.
export const returnSchema = z.object({
  loanId: z.number().positive(),
})

export type ReturnFormValues = z.infer<typeof returnSchema>
