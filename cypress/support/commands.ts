// Custom Cypress commands
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): void
      logout(): void
    }
  }
}

export {}
