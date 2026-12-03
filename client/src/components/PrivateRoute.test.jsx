import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import { Routes, Route } from 'react-router-dom'
import PrivateRoute from './PrivateRoute.jsx'
import { renderWithProviders, signInAs } from '../test/utils.jsx'

vi.mock('../api/api.js', () => ({ signout: vi.fn() }))

const renderGuarded = (adminOnly) =>
  renderWithProviders(
    <Routes>
      <Route path="/signin" element={<h1>Sign in page</h1>} />
      <Route path="/secret" element={<PrivateRoute adminOnly={adminOnly}><h1>Secret page</h1></PrivateRoute>} />
    </Routes>,
    { route: '/secret' }
  )

describe('PrivateRoute', () => {
  it('redirects visitors to sign in', () => {
    renderGuarded(false)
    expect(screen.getByRole('heading', { name: 'Sign in page' })).toBeInTheDocument()
  })

  it('lets a signed-in user through', () => {
    signInAs('user')
    renderGuarded(false)
    expect(screen.getByRole('heading', { name: 'Secret page' })).toBeInTheDocument()
  })

  it('blocks regular users from admin-only pages', () => {
    signInAs('user')
    renderGuarded(true)
    expect(screen.getByRole('heading', { name: 'Admins only' })).toBeInTheDocument()
    expect(screen.queryByText('Secret page')).not.toBeInTheDocument()
  })

  it('lets the admin into admin-only pages', () => {
    signInAs('admin')
    renderGuarded(true)
    expect(screen.getByRole('heading', { name: 'Secret page' })).toBeInTheDocument()
  })
})
