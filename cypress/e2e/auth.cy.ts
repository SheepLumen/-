describe('Authentication', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should display login page', () => {
    cy.contains('Sign in').click()
    cy.url().should('include', '/login')
    cy.get('input[placeholder="Email"]').should('be.visible')
    cy.get('input[placeholder="Password"]').should('be.visible')
  })

  it('should display register page', () => {
    cy.contains('Sign up').click()
    cy.url().should('include', '/register')
    cy.get('input[placeholder="Username"]').should('be.visible')
    cy.get('input[placeholder="Email"]').should('be.visible')
    cy.get('input[placeholder="Password"]').should('be.visible')
  })

  it('should login successfully', () => {
    cy.visit('/login')
    cy.get('input[placeholder="Email"]').type('test@test.com')
    cy.get('input[placeholder="Password"]').type('password')
    cy.contains('button', 'Sign in').click()

    // Wait for navigation
    cy.url().should('not.include', '/login')
    cy.contains('Global Feed').should('be.visible')
  })

  it('should register successfully', () => {
    cy.visit('/register')
    cy.get('input[placeholder="Username"]').type('testuser')
    cy.get('input[placeholder="Email"]').type('test@test.com')
    cy.get('input[placeholder="Password"]').type('password')
    cy.contains('button', 'Sign up').click()

    // Wait for navigation
    cy.url().should('not.include', '/register')
    cy.contains('Global Feed').should('be.visible')
  })

  it('should logout successfully', () => {
    // Login first
    cy.visit('/login')
    cy.get('input[placeholder="Email"]').type('test@test.com')
    cy.get('input[placeholder="Password"]').type('password')
    cy.contains('button', 'Sign in').click()

    // Check for settings link (user menu)
    cy.contains('Settings').click()
    cy.url().should('include', '/settings')

    // Logout
    cy.contains('button', 'Or click here to logout').click()

    // Should be redirected to home page
    cy.url().should('eq', Cypress.config().baseUrl + '/')
    cy.contains('Sign in').should('be.visible')
  })
})
