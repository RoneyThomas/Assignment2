import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext.jsx'

// Builds an unsigned JWT-shaped token; the client only reads its "exp" claim
export const fakeToken = (expInSeconds = 3600) =>
  ['header', btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + expInSeconds })), 'sig'].join('.')

// Stores a session the same way signing in does
export const signInAs = (role, overrides = {}) => {
  sessionStorage.setItem(
    'jwt',
    JSON.stringify({
      token: fakeToken(),
      user: { _id: 'u1', name: role === 'admin' ? 'Admin' : 'Jane', email: 'jane@example.com', role, ...overrides },
    })
  )
}

export const renderWithProviders = (ui, { route = '/' } = {}) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  )
