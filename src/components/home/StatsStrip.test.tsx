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

  it('falls back to placeholders when stats are unavailable', () => {
    render(<StatsStrip stats={null} />)

    expect(screen.getAllByText('—')).toHaveLength(3)
    expect(screen.getByText('Títulos no Acervo')).toBeInTheDocument()
  })
})
