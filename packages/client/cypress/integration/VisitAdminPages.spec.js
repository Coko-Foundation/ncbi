const { admin, organisation } = require('../support/credentials')
/* eslint-disable no-undef */

describe('Ncbi Admin pages ', () => {
  it('Visits admin page', () => {
    cy.visit('/login')

    cy.get('input[name="username"]').type(admin.username)
    cy.get('input[name="password"]').type(admin.password)
    cy.get('button[type="submit"]').click()

    cy.url().should('eq', `${Cypress.config().baseUrl}/`)

    cy.visit('/admin/organization')

    cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)

    cy.contains(organisation.name)
  })

  it('Validates Create of organisation', () => {
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')

    cy.get('input[name="name"]')
      .focus()
      .blur()
    cy.get('input[name="email"]')
      .focus()
      .blur()
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains('Name is required')
    cy.contains('Invalid email address')
    cy.get('button[data-test-id="cancel-new-organisation"]').click()
  })

  it('Creates new organisation ', () => {
    cy.get('button[data-test-id="create-organisation"]').click()

    cy.contains('New Organization')

    cy.get('input[name="name"]').type(organisation.name)
    cy.get('input[name="email"]').type(organisation.email)
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation.name)
  })

  it('Goes to Edit page of Organisation ', () => {
    cy.get('button[data-test-id="create-organisation"]').click()

    cy.contains('New Organization')

    cy.get('input[name="name"]').type(organisation.name)
    cy.get('input[name="email"]').type(organisation.email)
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation.name)
  })
})
