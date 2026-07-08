import { it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing'
import { CreateReturnDocument } from '@/gql/__generated__/graphql'
import { ReturnForm } from './ReturnForm'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), back: vi.fn() }),
}))

it('has no date input and confirms the return with a single click', async () => {
  let called = false
  const mocks = [{
    request: { query: CreateReturnDocument, variables: { input: { loanId: 1, operatorId: 2 } } },
    result: () => { called = true; return { data: { createReturn: { id: 1 } } } },
  }]

  render(
    <MockedProvider mocks={mocks}>
      <ReturnForm loanId={1} operatorId={2} />
    </MockedProvider>,
  )

  expect(screen.queryByLabelText(/data de devolução/i)).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /confirmar devolução/i }))
  await waitFor(() => expect(called).toBe(true))
})
