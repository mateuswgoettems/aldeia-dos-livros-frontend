'use client'

import { useState } from 'react'
import { useQuery } from '@apollo/client'
import Link from 'next/link'
import { graphql } from '@/gql/__generated__'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const PublicationsQuery = graphql(`
  query Publications($pagination: PaginationInput, $filter: PublicationFilterInput) {
    publications(pagination: $pagination, filter: $filter) {
      items {
        id
        title
        publicationYear
        isbn
        publisher
        edition
        coverUrl
        publicationTypeId
        publicationType {
          id
          description
        }
        authors {
          id
          name
        }
        createdAt
        updatedAt
      }
      total
      page
      totalPages
    }
  }
`)

export default function CatalogPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const limit = 20

  const { data, loading } = useQuery(PublicationsQuery, {
    variables: {
      pagination: { page, limit },
      filter: search ? { title: search } : undefined,
    },
  })

  const pubs = data?.publications
  const items = pubs?.items ?? []

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Catalog</h1>
        <Link href="/operator/catalog/new">
          <Button>Add publication</Button>
        </Link>
      </div>

      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Search by title…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
        />
      </div>

      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Year</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Authors</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-400">
                      No publications found.
                    </td>
                  </tr>
                )}
                {items.map((pub) => (
                  <tr key={pub.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{pub.title}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{pub.publicationYear}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{pub.publicationType?.description ?? '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {pub.authors?.map((a) => a.name).join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/operator/catalog/${pub.id}`} className="text-sm text-indigo-600 hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pubs && pubs.totalPages > 1 && (
            <div className="mt-4 flex items-center gap-2">
              <Button variant="secondary" onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>
                Previous
              </Button>
              <span className="text-sm text-gray-600">
                Page {pubs.page} of {pubs.totalPages}
              </span>
              <Button variant="secondary" onClick={() => setPage((p) => p + 1)} disabled={page >= pubs.totalPages}>
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
