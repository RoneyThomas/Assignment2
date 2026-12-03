import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Routes, Route } from 'react-router-dom'
import Signin from './Signin.jsx'
import { renderWithProviders, fakeToken } from '../test/utils.jsx'
import { signin } from '../api/api.js'

vi.mock('../api/api.js', () => ({ signin: vi.fn(), signout: vi.fn() }))

const renderSignin = () =>
  renderWithProviders(
    <Routes>
      <Route path="/signin" element={<Signin />} />
      <Route path="/" element={<h1>Home page</h1>} />
    </Routes>,
    { route: '/signin' }
  )

const submit = async (user, email, password) => {
  await user.type(screen.getByPlaceholderText('Email'), email)
  await user.type(screen.getByPlaceholderText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('Sign in page', () => {
  beforeEach(() => vi.clearAllMocks())

  it('signs in, saves the session and goes to the home page', async () => {
    const session = { token: fakeToken(), user: { _id: '1', name: 'Jane', email: 'jane@example.com', role: 'user' } }
    signin.mockResolvedValue(session)
    const user = userEvent.setup()
    renderSignin()

    await submit(user, 'jane@example.com', 'secret123')

    expect(signin).toHaveBeenCalledWith({ email: 'jane@example.com', password: 'secret123' })
    expect(await screen.findByRole('heading', { name: 'Home page' })).toBeInTheDocument()
    expect(JSON.parse(sessionStorage.getItem('jwt'))).toEqual(session)
  })

  it('shows an error for wrong credentials and stays on the page', async () => {
    signin.mockRejectedValue(new Error("Email and password don't match."))
    const user = userEvent.setup()
    renderSignin()

    await submit(user, 'jane@example.com', 'wrong')

    expect(await screen.findByText("Email and password don't match.")).toBeInTheDocument()
    expect(sessionStorage.getItem('jwt')).toBeNull()
  })
})
