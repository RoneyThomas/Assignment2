import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ItemSection from './ItemSection.jsx'
import { renderWithProviders, signInAs } from '../test/utils.jsx'

vi.mock('../api/api.js', () => ({ signout: vi.fn() }))

const items = [
  { _id: 'p1', title: 'Portfolio App', description: 'MERN site', completion: '2026-10-20T00:00:00.000Z' },
  { _id: 'p2', title: 'Task Tracker', description: 'React to-do app' },
]

const makeApi = () => ({
  list: vi.fn().mockResolvedValue(items),
  create: vi.fn().mockResolvedValue({}),
  update: vi.fn().mockResolvedValue({}),
  remove: vi.fn().mockResolvedValue({}),
  removeAll: vi.fn().mockResolvedValue({ message: '2 project(s) deleted successfully' }),
})

const renderSection = (api) =>
  renderWithProviders(<ItemSection api={api} heading="Projects" intro="Things I've built." noun="project" />)

describe('ItemSection (projects / education list)', () => {
  let api
  beforeEach(() => {
    api = makeApi()
  })

  it('lists items for visitors without any edit controls', async () => {
    renderSection(api)
    expect(await screen.findByText('Portfolio App')).toBeInTheDocument()
    expect(screen.getByText('Task Tracker')).toBeInTheDocument()
    expect(screen.getByText('Completed October 2026')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Add a project' })).not.toBeInTheDocument()
  })

  it('hides edit controls from signed-in regular users', async () => {
    signInAs('user')
    renderSection(api)
    await screen.findByText('Portfolio App')
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete all' })).not.toBeInTheDocument()
  })

  it('shows edit, delete and add controls to the admin', async () => {
    signInAs('admin')
    renderSection(api)
    await screen.findByText('Portfolio App')
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Delete all' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Add a project' })).toBeInTheDocument()
  })

  it('lets the admin add a project', async () => {
    signInAs('admin')
    const user = userEvent.setup()
    renderSection(api)
    await screen.findByText('Portfolio App')

    await user.type(screen.getByPlaceholderText('Title'), 'New Project')
    await user.type(screen.getByPlaceholderText('Description'), 'Built with tests')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'New Project', description: 'Built with tests' }))
    expect(await screen.findByText('Project added.')).toBeInTheDocument()
    expect(api.list).toHaveBeenCalledTimes(2) // reloaded after saving
  })

  it('pre-fills the form when the admin edits a project', async () => {
    signInAs('admin')
    const user = userEvent.setup()
    renderSection(api)
    const card = (await screen.findByText('Portfolio App')).closest('article')

    await user.click(within(card).getByRole('button', { name: 'Edit' }))

    expect(screen.getByRole('heading', { name: 'Edit project' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Title')).toHaveValue('Portfolio App')
    expect(screen.getByLabelText('Completion date')).toHaveValue('2026-10-20')
  })

  it('deletes a project after the admin confirms', async () => {
    signInAs('admin')
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const user = userEvent.setup()
    renderSection(api)
    const card = (await screen.findByText('Task Tracker')).closest('article')

    await user.click(within(card).getByRole('button', { name: 'Delete' }))

    expect(api.remove).toHaveBeenCalledWith('p2')
    expect(await screen.findByText('Project deleted.')).toBeInTheDocument()
  })

  it('shows a message when there is nothing to list', async () => {
    api.list.mockResolvedValue([])
    renderSection(api)
    expect(await screen.findByText('Nothing here yet.')).toBeInTheDocument()
  })
})
