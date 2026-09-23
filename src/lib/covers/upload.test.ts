import { describe, it, expect, vi, afterEach } from 'vitest'
import { coverFileProblem, uploadCover, MAX_COVER_BYTES } from './upload'

const originalFetch = global.fetch

afterEach(() => {
  global.fetch = originalFetch
})

function file(type: string, size = 1024) {
  return { type, size, name: 'capa' } as File
}

describe('coverFileProblem', () => {
  it('accepts the formats the API stores', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp', 'image/gif']) {
      expect(coverFileProblem(file(type))).toBeNull()
    }
  })

  it('turns away anything else before a request is made', () => {
    expect(coverFileProblem(file('application/pdf'))).toMatch(/JPG, PNG, WebP/)
  })

  it('turns away a file too large to be a book cover', () => {
    expect(coverFileProblem(file('image/png', MAX_COVER_BYTES + 1))).toMatch(/5 MB/)
  })
})

describe('uploadCover', () => {
  const prepared = {
    uploadUrl: 'https://s3.test/covers/7-1.png?signature',
    key: 'covers/7-1.png',
    publicUrl: 'https://cdn.test/covers/7-1.png',
  }

  function client(overrides: Record<string, unknown> = {}) {
    return {
      mutate: vi
        .fn()
        .mockResolvedValueOnce({ data: { prepareCoverUpload: prepared } })
        .mockResolvedValueOnce({
          data: { setPublicationCover: { id: 7, coverUrl: prepared.publicUrl } },
        }),
      ...overrides,
    }
  }

  it('asks where to put the file, puts it there, then records it', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true } as Response)
    const apollo = client()

    const coverUrl = await uploadCover(apollo as never, 7, file('image/png'))

    expect(coverUrl).toBe(prepared.publicUrl)

    const [, put] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ]
    expect(put.method).toBe('PUT')
    // The presigned URL is signed for this exact content type; anything else
    // is refused by the storage.
    expect((put.headers as Record<string, string>)['Content-Type']).toBe('image/png')

    const second = apollo.mutate.mock.calls[1][0] as {
      variables: { key: string }
    }
    expect(second.variables.key).toBe(prepared.key)
  })

  it('stops before recording anything when the upload itself fails', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 403 } as Response)
    const apollo = client()

    await expect(uploadCover(apollo as never, 7, file('image/png'))).rejects.toThrow(
      /não foi possível enviar/i,
    )
    expect(apollo.mutate).toHaveBeenCalledTimes(1)
  })

  it('refuses a file the API would not store, without calling anything', async () => {
    global.fetch = vi.fn()
    const apollo = client()

    await expect(
      uploadCover(apollo as never, 7, file('application/pdf')),
    ).rejects.toThrow(/JPG, PNG, WebP/)
    expect(apollo.mutate).not.toHaveBeenCalled()
    expect(global.fetch).not.toHaveBeenCalled()
  })
})
