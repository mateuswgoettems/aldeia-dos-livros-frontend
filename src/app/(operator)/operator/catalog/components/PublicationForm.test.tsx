import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing'
import { PublicationForm } from './PublicationForm'
import { PublicationTypesDocument, UpdatePublicationFormDocument } from '@/gql/__generated__/graphql'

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

describe('PublicationForm edit mode', () => {
  it('sends null for cleared optional fields', async () => {
    const result = vi.fn(() => ({
      data: { updatePublication: { __typename: 'Publication', id: 5, title: 'Some Book', publicationYear: 2020 } },
    }))
    const updateMock = {
      request: {
        query: UpdatePublicationFormDocument,
        variables: {
          id: 5,
          input: {
            title: 'Some Book',
            publicationYear: 2020,
            isbn: null,
            publisher: null,
            edition: null,
            publicationTypeId: 1,
            authors: [{ authorId: 1, role: 'MAIN_AUTHOR' }],
          },
        },
      },
      result,
    }
    render(
      <MockedProvider mocks={[publicationTypesMock, updateMock]}>
        <PublicationForm
          publicationId={5}
          defaultValues={{
            title: 'Some Book',
            publicationYear: 2020,
            isbn: '9780306406157',
            publisher: 'Pub',
            edition: '2',
            publicationTypeId: 1,
          }}
          defaultAuthors={[{ id: 1, name: 'Ada' }]}
        />
      </MockedProvider>,
    )

    await screen.findByRole('option', { name: 'Livro' })
    for (const label of [/ISBN/i, /Editora/i, /Edição/i]) {
      fireEvent.change(screen.getByLabelText(label), { target: { value: '' } })
    }
    fireEvent.click(screen.getByRole('button', { name: /Salvar alterações/i }))

    await waitFor(() => expect(result).toHaveBeenCalled())
  })
})
