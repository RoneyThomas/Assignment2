import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Layout from './Layout.jsx'
import { renderWithProviders, signInAs } from '../test/utils.jsx'
import { signout } from '../api/api.js'

vi.mock('../api/api.js', () => ({ signout: vi.fn().mockResolvedValue({}) }))

describe('Layout navigation', () => {
  it('shows the public links and sign in / sign up to visitors', () => {
    renderWithProviders(<Layout />)
    for (const name of ['Home', 'About', 'Projects', 'Education', 'Contact', 'Sign in', 'Sign up']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument()
    }
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument()
  })

  it('shows the user name and role, but no admin links, to a regular user', () => {
    signInAs('user')
    renderWithProviders(<Layout />)
    expect(screen.getByRole('link', { name: /Jane/ })).toHaveTextContent('user')
    expect(screen.queryByRole('link', { name: 'Messages' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('shows the Messages and Users links to the admin', () => {
    signInAs('admin')
    renderWithProviders(<Layout />)
    expect(screen.getByRole('link', { name: 'Messages' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument()
  })

  it('signs out and switches back to the visitor links', async () => {
    signInAs('user')
    const user = userEvent.setup()
    renderWithProviders(<Layout />)

    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(signout).toHaveBeenCalled()
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument()
    expect(sessionStorage.getItem('jwt')).toBeNull()
  })
})
