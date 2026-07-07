import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { StatsStrip } from './StatsStrip'

describe('StatsStrip', () => {
  afterEach(cleanup)

  it('renders the real counts', () => {
    render(<StatsStrip stats={{ publications: 8, copies: 19, activeReaders: 3 }} />)

    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('19')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('Títulos no Acervo')).toBeInTheDocument()
    expect(screen.getByText('Exemplares')).toBeInTheDocument()
    expect(screen.getByText('Leitores Ativos')).toBeInTheDocument()
  })

  it('falls back to loading skeletons when stats are unavailable', () => {
    const { container } = render(<StatsStrip stats={null} />)

    expect(screen.getByText('Títulos no Acervo')).toBeInTheDocument()
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThanOrEqual(3)
  })
})
