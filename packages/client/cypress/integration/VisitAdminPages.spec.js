const { admin } = require('../support/credentials')
/* eslint-disable no-undef */

describe('Ncbi Admin pages ', () => {
  it('Logs in the user succesfully ', () => {
    cy.visit('/login')

    cy.get('input[name="username"]').type(admin.username)
    cy.get('input[name="password"]').type(admin.password)
    cy.get('button[type="submit"]').click()

    cy.url().should('eq', `${Cypress.config().baseUrl}/`)

    cy.contains('Welcome NCBI')
    cy.contains('Admin')
    cy.contains('Organization')

    cy.contains('Logout')
  })

  it('Visits admin page', () => {
    cy.visit('/admin')

    cy.url().should('eq', `${Cypress.config().baseUrl}/admin`)

    cy.contains('Admin Page!')
  })

  it('Visits organization admin page', () => {
    cy.visit('/organization')

    cy.url().should('eq', `${Cypress.config().baseUrl}/organization`)

    cy.contains('Organization Admin Page !')
  })
})
