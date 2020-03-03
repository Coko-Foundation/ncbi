const { user } = require('../support/credentials')
/* eslint-disable no-undef */

describe('Ncbi Admin pages ', () => {
  it('Visits admin page', () => {
    cy.visit('/login')

    cy.get('input[name="username"]').type(user.username)
    cy.get('input[name="password"]').type(user.password)
    cy.get('button[type="submit"]').click()

    cy.url().should('eq', `${Cypress.config().baseUrl}/`)

    cy.visit('/admin')

    cy.url().should('eq', `${Cypress.config().baseUrl}/admin`)

    cy.contains('Admin Page!')
  })

  it('Visits organization admin page', () => {
    cy.visit('/login')

    cy.get('input[name="username"]').type(user.username)
    cy.get('input[name="password"]').type(user.password)
    cy.get('button[type="submit"]').click()

    cy.url().should('eq', `${Cypress.config().baseUrl}/`)
    cy.visit('/organization')

    cy.url().should('eq', `${Cypress.config().baseUrl}/organization`)

    cy.contains('Organization Admin Page !')
  })
})
