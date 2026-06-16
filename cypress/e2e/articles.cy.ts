describe('Articles', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should display articles on home page', () => {
    cy.contains('Global Feed').should('be.visible')
    cy.get('.article-preview').should('have.length.at.least', 1)
  })

  it('should display article details', () => {
    cy.get('.article-preview').first().click()
    cy.url().should('include', '/article/')
    cy.get('.article-page').should('be.visible')
  })

  it('should display tags', () => {
    cy.get('.tag-list').should('be.visible')
    cy.get('.tag-pill').should('have.length.at.least', 1)
  })

  it('should filter articles by tag', () => {
    // Get first tag from the sidebar
    cy.get('.sidebar .tag-pill').first().click()
    // Should show filtered articles
    cy.get('.article-preview').should('have.length.at.least', 1)
  })

  it('should navigate to editor page', () => {
    // Login first
    cy.visit('/login')
    cy.get('input[placeholder="Email"]').type('test@test.com')
    cy.get('input[placeholder="Password"]').type('password')
    cy.contains('button', 'Sign in').click()

    // Navigate to new article
    cy.contains('New Article').click()
    cy.url().should('include', '/editor')
  })
})
