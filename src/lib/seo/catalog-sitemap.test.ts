import { describe, it, expect, vi, afterEach } from 'vitest'
import { catalogEntries, fetchCatalogPublications } from './catalog-sitemap'

const originalFetch = global.fetch

afterEach(() => {
  global.fetch = originalFetch
})

function page(items: unknown[], totalPages: number) {
  return {
    json: () =>
      Promise.resolve({ data: { publications: { items, totalPages } } }),
  } as Response
}

describe('catalogEntries', () => {
  it('points at each book, newest change first in the eyes of a crawler', () => {
    const entries = catalogEntries(
      [{ id: 7, updatedAt: '2026-09-01T12:00:00.000Z' }],
      'https://aldeia.dev',
    )

    expect(entries).toEqual([
      {
        url: 'https://aldeia.dev/catalogo/7',
        lastModified: new Date('2026-09-01T12:00:00.000Z'),
        changeFrequency: 'weekly',
        priority: 0.7,
      },
    ])
  })

  it('leaves lastModified out when the API did not say', () => {
    const [entry] = catalogEntries([{ id: 7, updatedAt: null }], 'https://aldeia.dev')

    expect(entry.lastModified).toBeUndefined()
  })

  it('ignores a date it cannot parse instead of emitting an invalid one', () => {
    const [entry] = catalogEntries([{ id: 7, updatedAt: 'ontem' }], 'https://aldeia.dev')

    expect(entry.lastModified).toBeUndefined()
  })
})

describe('fetchCatalogPublications', () => {
  it('walks every page, because the API caps a page at 100', async () => {
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce(page([{ id: 1, updatedAt: null }], 2))
      .mockResolvedValueOnce(page([{ id: 2, updatedAt: null }], 2))

    const publications = await fetchCatalogPublications('http://api.test/graphql')

    expect(publications.map((p) => p.id)).toEqual([1, 2])
    expect(global.fetch).toHaveBeenCalledTimes(2)
  })

  it('gives back what it has when the API stops answering', async () => {
    // A sitemap that throws takes the route with it; a short sitemap is
    // survivable, and the next revalidation fixes it.
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce(page([{ id: 1, updatedAt: null }], 3))
      .mockRejectedValueOnce(new Error('ECONNREFUSED'))

    const publications = await fetchCatalogPublications('http://api.test/graphql')

    expect(publications.map((p) => p.id)).toEqual([1])
  })

  it('returns nothing rather than throwing when the API is down entirely', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'))

    await expect(
      fetchCatalogPublications('http://api.test/graphql'),
    ).resolves.toEqual([])
  })

  it('survives an answer that carries errors instead of data', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ errors: [{ message: 'boom' }] }),
    } as Response)

    await expect(
      fetchCatalogPublications('http://api.test/graphql'),
    ).resolves.toEqual([])
  })
})
