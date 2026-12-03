// A unique suffix so test data never collides with real data or earlier runs
export const unique = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`

// Signs in through the UI
Cypress.Commands.add('signinUI', (email, password) => {
  cy.visit('/signin')
  cy.get('input[placeholder="Email"]').type(email)
  cy.get('input[placeholder="Password"]').type(password, { log: false })
  cy.contains('button', 'Sign in').click()
  cy.location('pathname').should('eq', '/')
})

// Yields the admin's email and password from cypress.config.js
Cypress.Commands.add('adminCredentials', () =>
  cy.env(['adminPassword'], { log: false }).then(({ adminPassword }) => ({
    email: Cypress.expose('adminEmail'),
    password: adminPassword,
  }))
)

Cypress.Commands.add('signinAdmin', () =>
  cy.adminCredentials().then(({ email, password }) => cy.signinUI(email, password))
)

// Gets an API token for the admin, for setting up and cleaning up test data
Cypress.Commands.add('adminToken', () =>
  cy
    .adminCredentials()
    .then((credentials) => cy.request({ method: 'POST', url: '/auth/signin', body: credentials, log: false }))
    .its('body.token')
)

// Deletes every document in a collection whose field matches a value (admin API)
Cypress.Commands.add('cleanup', (collection, field, value) => {
  cy.adminToken().then((token) => {
    const auth = { Authorization: `Bearer ${token}` }
    cy.request({ url: `/api/${collection}`, headers: auth }).then(({ body }) => {
      body
        .filter((doc) => doc[field] === value)
        .forEach((doc) => cy.request({ method: 'DELETE', url: `/api/${collection}/${doc._id}`, headers: auth }))
    })
  })
})
