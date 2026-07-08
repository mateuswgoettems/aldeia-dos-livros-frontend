import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing'
import { PublicationForm } from './PublicationForm'
import { PublicationTypesDocument } from '@/gql/__generated__/graphql'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), back: vi.fn() }),
}))

const publicationTypesMock = {
  request: { query: PublicationTypesDocument },
  result: {
    data: { publicationTypes: [{ id: 1, description: 'Livro' }] },
  },
}

describe('PublicationForm', () => {
  it('shows an error and does not submit when no author is selected', async () => {
    render(
      <MockedProvider mocks={[publicationTypesMock]}>
        <PublicationForm />
      </MockedProvider>,
    )

    fireEvent.change(screen.getByLabelText(/Título/i), { target: { value: 'Some Book' } })
    fireEvent.change(screen.getByLabelText(/Ano de publicação/i), { target: { value: '2020' } })

    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Livro' })).toBeInTheDocument()
    })
    fireEvent.change(screen.getByLabelText(/Tipo de publicação/i), { target: { value: '1' } })

    fireEvent.click(screen.getByRole('button', { name: /Criar publicação/i }))

    expect(await screen.findByText(/pelo menos um autor/i)).toBeInTheDocument()
  })
})
