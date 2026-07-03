import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { ProfileCard } from './ProfileCard'

const me = {
  id: 2,
  fullName: 'Ada Lovelace',
  email: 'ada@aldeia.dev',
  cpf: '000.000.000-00',
  matricula: 'S0001',
  username: 'ada',
  role: 'STUDENT',
  phone: '5199999999',
  createdAt: '2026-01-01T00:00:00.000Z',
}

describe('ProfileCard', () => {
  afterEach(cleanup)

  it('shows every profile field', () => {
    render(<ProfileCard me={me} />)

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument()
    expect(screen.getByText('ada@aldeia.dev')).toBeInTheDocument()
    expect(screen.getByText('000.000.000-00')).toBeInTheDocument()
    expect(screen.getByText('S0001')).toBeInTheDocument()
    expect(screen.getByText('ada')).toBeInTheDocument()
    expect(screen.getByText('5199999999')).toBeInTheDocument()
  })

  it('links to the password change page', () => {
    render(<ProfileCard me={me} />)

    expect(screen.getByRole('link', { name: /alterar senha/i })).toHaveAttribute(
      'href',
      '/alterar-senha',
    )
  })

  it('shows a placeholder when the phone is missing', () => {
    render(<ProfileCard me={{ ...me, phone: null }} />)

    expect(screen.getByText('Não informado')).toBeInTheDocument()
  })
})
