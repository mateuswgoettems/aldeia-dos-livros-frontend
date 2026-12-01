import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import DemoBanner from './DemoBanner'
import { site } from '@/lib/site'

describe('DemoBanner', () => {
  afterEach(cleanup)

  it('says the site is a demo and links to its author', () => {
    render(<DemoBanner />)
    expect(screen.getByRole('note')).toHaveTextContent(/demonstração/i)
    const link = screen.getByRole('link', { name: site.demo.author })
    expect(link).toHaveAttribute('href', site.demo.authorUrl)
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
  })
})
