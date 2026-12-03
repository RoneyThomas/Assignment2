import { defineConfig } from 'cypress'

// Runs against the dev server by default (start it with `npm run dev`).
// To test the deployed site: CYPRESS_BASE_URL=https://<your-app>.run.app npm run e2e
export default defineConfig({
  e2e: {
    baseUrl: process.env.CYPRESS_BASE_URL || 'http://localhost:5173',
    video: true,
    videoCompression: true,
    screenshotOnRunFailure: true,
    viewportWidth: 1280,
    viewportHeight: 800,
    defaultCommandTimeout: 10000,
  },
  // Readable in specs with Cypress.expose('adminEmail')
  expose: {
    adminEmail: process.env.CYPRESS_ADMIN_EMAIL || 'admin@portfolio.com',
  },
  // Secret values are only readable with cy.env([...])
  env: {
    adminPassword: process.env.CYPRESS_ADMIN_PASSWORD || 'password123',
  },
})
