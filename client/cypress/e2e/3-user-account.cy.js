import { unique } from '../support/e2e.js'

describe('Regular user account', () => {
  const email = `e2e-user-${unique()}@example.com`
  const password = 'secret123'

  after(() => cy.cleanup('users', 'email', email))

  it('signs up, signs in and only gets read access', () => {
    cy.visit('/signup')
    cy.get('input[placeholder="Name"]').type('Cypress User')
    cy.get('input[placeholder="Email"]').type(email)
    cy.get('input[type="password"]').type(password)
    cy.contains('button', 'Create account').click()
    cy.contains('h1', 'Account created')

    cy.signinUI(email, password)
    cy.get('header nav').should('contain', 'Cypress User').and('contain', 'user')
    cy.get('header nav').should('not.contain', 'Messages').and('not.contain', 'Users')

    // Can view projects but has no edit controls
    cy.get('header nav').contains('a', 'Projects').click()
    cy.get('.card').should('have.length.at.least', 1)
    cy.contains('button', 'Edit').should('not.exist')
    cy.contains('button', 'Delete all').should('not.exist')
    cy.contains('h2', 'Add a project').should('not.exist')

    // Admin pages are blocked
    cy.visit('/messages')
    cy.contains('h1', 'Admins only')
  })

  it('rejects a wrong password', () => {
    cy.visit('/signin')
    cy.get('input[placeholder="Email"]').type(email)
    cy.get('input[placeholder="Password"]').type('wrong-password')
    cy.contains('button', 'Sign in').click()
    cy.contains('.error', "Email and password don't match.")
    cy.location('pathname').should('eq', '/signin')
  })

  it('updates the profile and signs out', () => {
    cy.signinUI(email, password)
    cy.get('header nav').contains('a', 'Cypress User').click()
    cy.contains('h1', 'My profile')
    cy.get('input[name="name"]').clear().type('Cypress User Edited')
    cy.contains('button', 'Save').click()
    cy.contains('.success', 'Profile updated.')
    cy.get('header nav').should('contain', 'Cypress User Edited')

    cy.contains('button', 'Sign out').click()
    cy.get('header nav').should('contain', 'Sign in')
  })
})
