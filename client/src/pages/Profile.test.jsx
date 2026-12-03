import { describe, it, expect, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Profile from './Profile.jsx'
import { renderWithProviders, signInAs } from '../test/utils.jsx'
import { users } from '../api/api.js'

vi.mock('../api/api.js', () => ({
  users: { read: vi.fn(), update: vi.fn() },
  signout: vi.fn(),
}))

const profile = { _id: 'u1', name: 'Jane', email: 'jane@example.com', role: 'user', created: '2026-11-01T00:00:00.000Z' }

describe('Profile page', () => {
  it('waits for the profile before showing the form', async () => {
    signInAs('user')
    users.read.mockResolvedValue(profile)
    renderWithProviders(<Profile />)
    expect(screen.getByText('Loading…')).toBeInTheDocument()
    expect(await screen.findByLabelText('Name')).toHaveValue('Jane')
  })

  it('saves changes and updates the name in the navbar session', async () => {
    signInAs('user')
    users.read.mockResolvedValue(profile)
    users.update.mockResolvedValue({ ...profile, name: 'Jane Edited' })
    const user = userEvent.setup()
    renderWithProviders(<Profile />)

    const name = await screen.findByLabelText('Name')
    await user.clear(name)
    await user.type(name, 'Jane Edited')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(users.update).toHaveBeenCalledWith('u1', { name: 'Jane Edited', email: 'jane@example.com' })
    expect(await screen.findByText('Profile updated.')).toBeInTheDocument()
    expect(JSON.parse(sessionStorage.getItem('jwt')).user.name).toBe('Jane Edited')
  })
})
