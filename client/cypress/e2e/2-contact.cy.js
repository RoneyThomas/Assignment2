import { unique } from '../support/e2e.js'

describe('Contact form', () => {
  const email = `e2e-contact-${unique()}@example.com`

  after(() => cy.cleanup('contacts', 'email', email))

  it('saves a message to the database and the admin can see it', () => {
    cy.visit('/contact')
    cy.get('input[placeholder="First name"]').type('Cypress')
    cy.get('input[placeholder="Last name"]').type('Visitor')
    cy.get('input[placeholder="Email"]').type(email)
    cy.contains('button', 'Send').click()

    cy.contains('.success', 'Your details were sent')
    cy.get('input[placeholder="First name"]').should('have.value', '')

    cy.signinAdmin()
    cy.get('header nav').contains('a', 'Messages').click()
    cy.contains('tr', email).should('contain', 'Cypress').and('contain', 'Visitor')
  })

  it('does not submit when required fields are empty', () => {
    cy.visit('/contact')
    cy.contains('button', 'Send').click()
    cy.get('input[placeholder="First name"]:invalid').should('exist')
    cy.get('.success').should('not.exist')
  })
})
