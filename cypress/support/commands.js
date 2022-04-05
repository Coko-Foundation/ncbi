import 'cypress-file-upload'

// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
Cypress.Commands.add('login', ({ username, password }) => {
  cy.visit('/login')

  cy.get('input[name="username"]').type(username)
  cy.get('input[name="password"]').type(password)
  cy.get('button[type="button"]').click()

  cy.url().should('eq', `${Cypress.config().baseUrl}/dashboard`)
})

Cypress.Commands.add('logout', () => {
  cy.get('.sc-kGXeez').contains('Logout').click()
  //   cy.url().contains(`${Cypress.config().baseUrl}/login`)
})

Cypress.Commands.add(
  'addOrganisation',
  (
    organisation,
    admin,
    bookShelfType = 'name="settings.type.publisher"',
    collectionType = 'name="settings.collections.funded"',
  ) => {
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation.name)
    cy.get('input[name="abbreviation"]').type(organisation.abbreviatedName)
    cy.get(`input[${bookShelfType}]`).click({ force: true })
    cy.get(`input[${collectionType}]`).click({ force: true })
    cy.get('.css-ytkmkg-control').click().type(`${admin}{enter}`)
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation.name)
  },
)
