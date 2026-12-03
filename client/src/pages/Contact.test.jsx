import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contact from './Contact.jsx'
import { renderWithProviders } from '../test/utils.jsx'
import { contacts } from '../api/api.js'

vi.mock('../api/api.js', () => ({
  contacts: { create: vi.fn() },
  signout: vi.fn(),
}))

const fillForm = async (user) => {
  await user.type(screen.getByPlaceholderText('First name'), 'Jane')
  await user.type(screen.getByPlaceholderText('Last name'), 'Doe')
  await user.type(screen.getByPlaceholderText('Email'), 'jane@example.com')
}

describe('Contact page', () => {
  beforeEach(() => vi.clearAllMocks())

  it('renders the contact form', () => {
    renderWithProviders(<Contact />)
    expect(screen.getByRole('heading', { name: 'Contact' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument()
  })

  it('submits the form, shows a success message and clears the fields', async () => {
    contacts.create.mockResolvedValue({ _id: '1' })
    const user = userEvent.setup()
    renderWithProviders(<Contact />)

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(contacts.create).toHaveBeenCalledWith(
      { firstname: 'Jane', lastname: 'Doe', email: 'jane@example.com' },
      false
    )
    expect(await screen.findByText(/your details were sent/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText('First name')).toHaveValue('')
  })

  it('shows the error from the server when saving fails', async () => {
    contacts.create.mockRejectedValue(new Error('Please fill a valid email address'))
    const user = userEvent.setup()
    renderWithProviders(<Contact />)

    await fillForm(user)
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(await screen.findByText('Please fill a valid email address')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('First name')).toHaveValue('Jane')
  })
})
