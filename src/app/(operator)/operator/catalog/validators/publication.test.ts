import { describe, it, expect } from 'vitest'
import { publicationSchema } from './publication'

describe('publicationSchema', () => {
  const valid = {
    title: 'Clean Code',
    publicationYear: 2008,
    publicationTypeId: 1,
  }

  it('accepts a minimal valid publication', () => {
    expect(publicationSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty title', () => {
    const result = publicationSchema.safeParse({ ...valid, title: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('title')
    }
  })

  it('rejects title longer than 100 chars', () => {
    const result = publicationSchema.safeParse({ ...valid, title: 'a'.repeat(101) })
    expect(result.success).toBe(false)
  })

  it('rejects non-integer publicationYear', () => {
    const result = publicationSchema.safeParse({ ...valid, publicationYear: 20.5 })
    expect(result.success).toBe(false)
  })

  it('rejects publicationYear before 1000', () => {
    const result = publicationSchema.safeParse({ ...valid, publicationYear: 999 })
    expect(result.success).toBe(false)
  })

  it('accepts optional isbn when provided in valid format', () => {
    const result = publicationSchema.safeParse({
      ...valid,
      isbn: '978-3-16-148410-0',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid isbn', () => {
    const result = publicationSchema.safeParse({ ...valid, isbn: 'not-an-isbn' })
    expect(result.success).toBe(false)
  })
})
