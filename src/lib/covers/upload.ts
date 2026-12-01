import { gql, type ApolloClient } from '@apollo/client'

/** What the API stores, and what the presigned URL will be signed for. */
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const ACCEPT_ATTRIBUTE = ACCEPTED_TYPES.join(',')
export const MAX_COVER_BYTES = 5 * 1024 * 1024

const PrepareCoverUpload = gql`
  mutation PrepareCoverUpload($publicationId: Int!, $contentType: String!) {
    prepareCoverUpload(publicationId: $publicationId, contentType: $contentType) {
      uploadUrl
      key
      publicUrl
    }
  }
`

const SetPublicationCover = gql`
  mutation SetPublicationCover($publicationId: Int!, $key: String!) {
    setPublicationCover(publicationId: $publicationId, key: $key) {
      id
      coverUrl
    }
  }
`

/** The reason this file cannot be a cover, or null when it can. */
export function coverFileProblem(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return 'Formato não aceito. Use JPG, PNG, WebP ou GIF.'
  }
  if (file.size > MAX_COVER_BYTES) {
    return 'Imagem muito grande. O limite é 5 MB.'
  }
  return null
}

/**
 * Three steps, in order: ask the API where to put the file, put it there,
 * then tell the API it is there. The file goes straight to the storage —
 * it never passes through this server or the GraphQL API.
 *
 * Nothing is recorded if the upload fails, so a book keeps the cover it had.
 */
export async function uploadCover(
  client: ApolloClient<unknown>,
  publicationId: number,
  file: File,
): Promise<string> {
  const problem = coverFileProblem(file)
  if (problem) throw new Error(problem)

  const prepared = await client.mutate({
    mutation: PrepareCoverUpload,
    variables: { publicationId, contentType: file.type },
  })
  const upload = (
    prepared.data as {
      prepareCoverUpload: { uploadUrl: string; key: string; publicUrl: string }
    }
  ).prepareCoverUpload

  const response = await fetch(upload.uploadUrl, {
    method: 'PUT',
    // Must match what the URL was signed for, or the storage refuses it.
    headers: { 'Content-Type': file.type },
    body: file,
  })

  if (!response.ok) {
    throw new Error(
      `Não foi possível enviar a imagem (${response.status}). Tente novamente.`,
    )
  }

  await client.mutate({
    mutation: SetPublicationCover,
    variables: { publicationId, key: upload.key },
  })

  return upload.publicUrl
}
