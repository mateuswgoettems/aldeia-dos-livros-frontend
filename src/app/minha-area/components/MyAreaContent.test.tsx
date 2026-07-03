import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MyAreaContent } from './MyAreaContent'
import type { MyLoan } from '../lib/loans'

const me = {
  id: 2,
  fullName: 'Ada Lovelace',
  email: 'ada@aldeia.dev',
  createdAt: '2026-01-01T00:00:00.000Z',
}

function makeLoan(overrides: Partial<MyLoan> = {}): MyLoan {
  return {
    id: 1,
    loanDateTime: '2026-06-01T10:00:00.000Z',
    expectedReturnDate: '2026-06-15T00:00:00.000Z',
    returnDate: null,
    isOverdue: false,
    copy: {
      id: 3,
      publication: { id: 4, title: 'Dom Casmurro' },
    },
    ...overrides,
  }
}

describe('MyAreaContent', () => {
  it('shows the user name and email', () => {
    render(<MyAreaContent me={me} loans={[]} />)

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.getByText('ada@aldeia.dev')).toBeInTheDocument()
  })

  it('links to the profile page', () => {
    render(<MyAreaContent me={me} loans={[]} />)

    expect(screen.getByRole('link', { name: /ver perfil/i })).toHaveAttribute(
      'href',
      '/minha-area/perfil',
    )
  })

  it('shows an empty state when there are no active loans', () => {
    render(<MyAreaContent me={me} loans={[]} />)

    expect(screen.getByText('Nenhum empréstimo ativo')).toBeInTheDocument()
  })

  it('lists an active loan with its publication title', () => {
    render(<MyAreaContent me={me} loans={[makeLoan()]} />)

    expect(screen.getByText('Dom Casmurro')).toBeInTheDocument()
    expect(screen.getByText('Ativo')).toBeInTheDocument()
  })

  it('marks overdue loans', () => {
    render(<MyAreaContent me={me} loans={[makeLoan({ isOverdue: true })]} />)

    expect(screen.getByText('Atrasado')).toBeInTheDocument()
  })

  it('lists returned loans under the history section', () => {
    render(
      <MyAreaContent
        me={me}
        loans={[makeLoan({ returnDate: '2026-06-10T00:00:00.000Z' })]}
      />,
    )

    expect(screen.getByText('Nenhum empréstimo ativo')).toBeInTheDocument()
    expect(screen.getByText('Devolvido')).toBeInTheDocument()
  })

  it('falls back to the copy id when the publication is missing', () => {
    render(
      <MyAreaContent me={me} loans={[makeLoan({ copy: { id: 3, publication: null } })]} />,
    )

    expect(screen.getByText('Exemplar #3')).toBeInTheDocument()
  })
})
