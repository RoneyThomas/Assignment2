import { unique } from '../support/e2e.js'

describe('Admin', () => {
  const title = `E2E Project ${unique()}`
  const qualification = `E2E Certificate ${unique()}`

  beforeEach(() => cy.signinAdmin())

  after(() => {
    cy.cleanup('projects', 'title', title)
    cy.cleanup('projects', 'title', `${title} (edited)`)
    cy.cleanup('qualifications', 'title', qualification)
  })

  it('sees the admin links and role badge', () => {
    cy.get('header nav').should('contain', 'Messages').and('contain', 'Users').and('contain', 'admin')
  })

  it('creates, edits and deletes a project', () => {
    cy.get('header nav').contains('a', 'Projects').click()

    // Create
    cy.get('input[placeholder="Title"]').type(title)
    cy.get('input[placeholder="Email"]').type('roneythomas6@gmail.com')
    cy.get('input[name="completion"]').type('2026-11-30')
    cy.get('textarea[placeholder="Description"]').type('Created by a Cypress end-to-end test')
    cy.contains('button', 'Add').click()
    cy.contains('.success', 'Project added.')
    cy.contains('.card', title).should('contain', 'November 2026')

    // Update
    cy.contains('.card', title).contains('button', 'Edit').click()
    cy.contains('h2', 'Edit project')
    cy.get('input[placeholder="Title"]').should('have.value', title).clear().type(`${title} (edited)`)
    cy.contains('button', 'Save changes').click()
    cy.contains('.success', 'Project updated.')
    cy.contains('.card', `${title} (edited)`)

    // The change was saved to the database: it survives a reload
    cy.reload()
    cy.contains('.card', `${title} (edited)`)

    // Delete
    cy.on('window:confirm', () => true)
    cy.contains('.card', `${title} (edited)`).contains('button', 'Delete').click()
    cy.contains('.success', 'Project deleted.')
    cy.contains('.card', `${title} (edited)`).should('not.exist')
  })

  it('adds and deletes a qualification', () => {
    cy.get('header nav').contains('a', 'Education').click()
    cy.get('input[placeholder="Title"]').type(qualification)
    cy.get('textarea[placeholder="Description"]').type('Added by Cypress')
    cy.contains('button', 'Add').click()
    cy.contains('.card', qualification)

    cy.on('window:confirm', () => true)
    cy.contains('.card', qualification).contains('button', 'Delete').click()
    cy.contains('.card', qualification).should('not.exist')
  })

  it('opens the users page and sees their own account', () => {
    cy.get('header nav').contains('a', 'Users').click()
    cy.contains('tr', Cypress.expose('adminEmail')).should('contain', '(you)')
  })
})
