import { describe, it, expect } from 'vitest'
import auth from './auth.js'
import { fakeToken } from '../test/utils.jsx'

describe('auth helper', () => {
  it('returns false when nobody is signed in', () => {
    expect(auth.isAuthenticated()).toBe(false)
  })

  it('stores and returns a valid session', () => {
    const session = { token: fakeToken(), user: { name: 'Jane', role: 'user' } }
    auth.authenticate(session)
    expect(auth.isAuthenticated()).toEqual(session)
  })

  it('treats an expired token as signed out', () => {
    auth.authenticate({ token: fakeToken(-60), user: { name: 'Jane' } })
    expect(auth.isAuthenticated()).toBe(false)
  })

  it('treats a malformed token as signed out', () => {
    auth.authenticate({ token: 'not-a-jwt', user: { name: 'Jane' } })
    expect(auth.isAuthenticated()).toBe(false)
  })

  it('clears the session on sign out', () => {
    auth.authenticate({ token: fakeToken(), user: { name: 'Jane' } })
    auth.clearJWT()
    expect(auth.isAuthenticated()).toBe(false)
  })
})
