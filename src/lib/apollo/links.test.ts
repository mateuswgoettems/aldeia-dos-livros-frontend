import { describe, it, expect, beforeEach } from 'vitest'
import { isRefreshRunning, resetRefreshState } from './links'

describe('refresh mutex state', () => {
  beforeEach(() => {
    resetRefreshState()
  })

  it('reports not running initially', () => {
    expect(isRefreshRunning()).toBe(false)
  })
})
