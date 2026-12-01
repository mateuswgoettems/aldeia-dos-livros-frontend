import { describe, expect, it } from 'vitest'
import { clientInfoHeaders } from './client-info'

describe('clientInfoHeaders', () => {
  it('names the browser and the server as separate clients', () => {
    const env = { NEXT_PUBLIC_APP_VERSION: 'abc1234' }
    expect(clientInfoHeaders('browser', env)).toEqual({
      'apollographql-client-name': 'aldeia-dos-livros-web',
      'apollographql-client-version': 'abc1234',
    })
    expect(clientInfoHeaders('server', env)['apollographql-client-name']).toBe(
      'aldeia-dos-livros-web-server',
    )
  })

  it('reports "dev" when no version was set at build time', () => {
    expect(clientInfoHeaders('browser', {})['apollographql-client-version']).toBe('dev')
    expect(
      clientInfoHeaders('server', { NEXT_PUBLIC_APP_VERSION: '  ' })['apollographql-client-version'],
    ).toBe('dev')
  })
})
