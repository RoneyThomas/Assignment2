describe('Navigation', () => {
  it('loads the home page', () => {
    cy.visit('/')
    cy.title().should('contain', 'Roney Thomas')
    cy.contains('h1', 'Roney Thomas')
    cy.contains('a', 'View my projects').should('have.attr', 'href', '/projects')
  })

  it('moves between every public page using the navbar', () => {
    cy.visit('/')
    const pages = [
      ['About', '/about', 'About me'],
      ['Projects', '/projects', 'Projects'],
      ['Education', '/education', 'Education'],
      ['Contact', '/contact', 'Contact'],
      ['Sign in', '/signin', 'Sign in'],
      ['Sign up', '/signup', 'Sign up'],
      ['Home', '/', 'Roney Thomas'],
    ]
    pages.forEach(([link, path, heading]) => {
      cy.get('header nav').contains('a', link).click()
      cy.location('pathname').should('eq', path)
      cy.contains('h1', heading)
    })
  })

  it('shows projects and education loaded from the database', () => {
    cy.visit('/projects')
    cy.get('.card').should('have.length.at.least', 1)
    cy.visit('/education')
    cy.get('.card').should('have.length.at.least', 1)
  })

  it('shows a not found page for unknown URLs', () => {
    cy.visit('/this-page-does-not-exist')
    cy.contains('h1', 'Page not found')
    cy.contains('a', 'Go home').click()
    cy.location('pathname').should('eq', '/')
  })

  it('sends visitors to sign in when they open a protected page', () => {
    cy.visit('/profile')
    cy.location('pathname').should('eq', '/signin')
  })
})
