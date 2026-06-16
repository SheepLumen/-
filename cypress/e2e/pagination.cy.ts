describe('Pagination', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should display pagination when articles exist', () => {
    cy.get('.article-preview').should('have.length.at.least', 1)
    cy.get('.pagination-container').should('be.visible')
  })

  it('should update URL when clicking page numbers', () => {
    cy.get('.pagination .page-item').eq(1).click()
    cy.url().should('include', 'page=2')
  })

  it('should navigate to correct page from URL', () => {
    cy.visit('/?page=2')
    cy.get('.pagination .page-item.active').should('contain', '2')
  })

  it('should display 10 articles per page', () => {
    cy.get('.article-preview').should('have.length.at.most', 10)
  })

  it('should work on profile page', () => {
    cy.visit('/profile/testuser')
    cy.get('.pagination-container').should('be.visible')
  })

  it('should update profile page URL when clicking page numbers', () => {
    cy.visit('/profile/testuser')
    cy.get('.pagination .page-item').eq(1).click()
    cy.url().should('include', 'page=2')
  })

  it('should preserve tab parameter in profile page URL', () => {
    cy.visit('/profile/testuser?tab=favorites')
    cy.get('.pagination .page-item').eq(1).click()
    cy.url().should('include', 'tab=favorites')
    cy.url().should('include', 'page=2')
  })

  it('should reset to page 1 when switching tabs', () => {
    cy.visit('/profile/testuser?page=2&tab=my')
    cy.contains('Favorited Articles').click()
    cy.url().should('include', 'page=1')
    cy.url().should('include', 'tab=favorites')
  })
})
