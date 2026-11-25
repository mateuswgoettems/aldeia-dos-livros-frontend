import { it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { InMemoryCache } from '@apollo/client'
import { MockedProvider } from '@apollo/client/testing'
import { PublicationsDocument, CopiesDocument, UsersPageDocument } from '@/gql/__generated__/graphql'
import { LoanForm } from './LoanForm'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), back: vi.fn() }),
}))

const mocks = [
  {
    request: {
      query: PublicationsDocument,
      variables: { filter: { title: 'clean', onlyWithAvailableCopy: true } },
    },
    result: {
      data: {
        publications: {
          __typename: 'PublicationsPage',
          items: [{
            __typename: 'PublicationObject',
            id: 1,
            title: 'Clean Code',
            publicationYear: 2008,
            isbn: null,
            publisher: null,
            edition: null,
            coverUrl: null,
            publicationTypeId: 1,
            publicationType: { __typename: 'PublicationTypeObject', id: 1, description: 'Book' },
            authors: [],
            createdAt: '',
            updatedAt: '',
          }],
          total: 1, page: 1, totalPages: 1,
        },
      },
    },
  },
  {
    request: { query: CopiesDocument, variables: { filter: { publicationId: 1, status: 'AVAILABLE' } } },
    result: {
      data: {
        copies: [{ __typename: 'CopyObject', id: 10, code: 'CC-01', status: 'AVAILABLE', publicationId: 1 }],
      },
    },
  },
  {
    request: { query: UsersPageDocument, variables: { pagination: { page: 1, limit: 100 } } },
    result: { data: { users: { __typename: 'UsersPage', items: [] } } },
  },
]

it('finds a book by title and lets the operator pick a copy', async () => {
  render(
    <MockedProvider mocks={mocks}>
      <LoanForm />
    </MockedProvider>,
  )

  fireEvent.change(screen.getByPlaceholderText(/buscar livro/i), { target: { value: 'clean' } })
  await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument())
  fireEvent.click(screen.getByText('Clean Code'))
  await waitFor(() => expect(screen.getByText(/CC-01/)).toBeInTheDocument())
})

it('shows an error message when no book matches the search', async () => {
  const emptyMocks = [{
    request: { query: PublicationsDocument, variables: { filter: { title: 'zzz', onlyWithAvailableCopy: true } } },
    result: { data: { publications: { __typename: 'PublicationsPage', items: [], total: 0, page: 1, totalPages: 0 } } },
  }]
  render(
    <MockedProvider mocks={emptyMocks}>
      <LoanForm />
    </MockedProvider>,
  )
  fireEvent.change(screen.getByPlaceholderText(/buscar livro/i), { target: { value: 'zzz' } })
  expect(await screen.findByText(/nenhum livro encontrado/i)).toBeInTheDocument()
})

it('shows fresh copies from the network instead of a stale cached one', async () => {
  const cache = new InMemoryCache()
  cache.writeQuery({
    query: CopiesDocument,
    variables: { filter: { publicationId: 1, status: 'AVAILABLE' } },
    data: { copies: [{ id: 10, code: 'CC-01', status: 'AVAILABLE', publicationId: 1, createdAt: '', updatedAt: '' }] },
  })
  const freshMocks = [
    mocks[0],
    {
      request: { query: CopiesDocument, variables: { filter: { publicationId: 1, status: 'AVAILABLE' } } },
      result: {
        data: {
          copies: [{ __typename: 'CopyObject', id: 11, code: 'CC-02', status: 'AVAILABLE', publicationId: 1, createdAt: '', updatedAt: '' }],
        },
      },
    },
    mocks[2],
  ]
  render(
    <MockedProvider mocks={freshMocks} cache={cache}>
      <LoanForm />
    </MockedProvider>,
  )

  fireEvent.change(screen.getByPlaceholderText(/buscar livro/i), { target: { value: 'clean' } })
  await waitFor(() => expect(screen.getByText('Clean Code')).toBeInTheDocument())
  fireEvent.click(screen.getByText('Clean Code'))
  await waitFor(() => expect(screen.getByText(/CC-02/)).toBeInTheDocument())
  expect(screen.queryByText(/CC-01/)).not.toBeInTheDocument()
})
