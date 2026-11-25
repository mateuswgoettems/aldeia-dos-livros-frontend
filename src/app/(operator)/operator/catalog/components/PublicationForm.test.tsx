import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing'
import { PublicationForm } from './PublicationForm'
import {
  CreatePublicationFormDocument,
  PublicationTypesDocument,
  UpdatePublicationFormDocument,
} from '@/gql/__generated__/graphql'

const { uploadCover } = vi.hoisted(() => ({ uploadCover: vi.fn() }))
vi.mock('@/lib/covers/upload', async (orig) => ({
  ...(await orig<typeof import('@/lib/covers/upload')>()),
  uploadCover,
}))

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

describe('PublicationForm cover upload failure', () => {
  it('updates the created publication on resubmit instead of creating another', async () => {
    uploadCover.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce(undefined)
    const input = {
      title: 'Some Book',
      publicationYear: 2020,
      publicationTypeId: 1,
      authors: [{ authorId: 1, role: 'MAIN_AUTHOR' }],
    }
    const created = { __typename: 'Publication', id: 9, title: 'Some Book', publicationYear: 2020 }
    const createResult = vi.fn(() => ({ data: { createPublication: created } }))
    const updateResult = vi.fn(() => ({ data: { updatePublication: created } }))
    const mocks = [
      publicationTypesMock,
      { request: { query: CreatePublicationFormDocument, variables: { input } }, result: createResult },
      {
        request: {
          query: UpdatePublicationFormDocument,
          variables: { id: 9, input: { ...input, isbn: null, publisher: null, edition: null } },
        },
        result: updateResult,
      },
    ]
    const { container } = render(
      <MockedProvider mocks={mocks}>
        <PublicationForm
          defaultValues={{ title: 'Some Book', publicationYear: 2020, publicationTypeId: 1 }}
          defaultAuthors={[{ id: 1, name: 'Ada' }]}
        />
      </MockedProvider>,
    )
    await screen.findByRole('option', { name: 'Livro' })
    const file = new File(['x'], 'c.png', { type: 'image/png' })
    fireEvent.change(container.querySelector('input[type=file]')!, { target: { files: [file] } })

    fireEvent.click(screen.getByRole('button', { name: /Criar publicação/i }))
    expect(await screen.findByText(/Publicação criada, mas o envio da capa falhou/i)).toBeInTheDocument()

    fireEvent.click(await screen.findByRole('button', { name: /Salvar alterações/i }))
    await waitFor(() => expect(uploadCover).toHaveBeenCalledTimes(2))
    expect(createResult).toHaveBeenCalledTimes(1)
    expect(updateResult).toHaveBeenCalledTimes(1)
    expect(uploadCover.mock.calls[1][1]).toBe(9)
  })
})
