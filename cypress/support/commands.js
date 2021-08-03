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

  if (username === 'admin')
    cy.url().should('eq', `${Cypress.config().baseUrl}/dashboard`)
  else cy.url().should('eq', `${Cypress.config().baseUrl}/organizations`)
})

Cypress.Commands.add('logout', () => {
  cy.get('[data-test-id=""]').click()
  cy.get('ul > li').contains('Log out').click()
})

Cypress.Commands.add(
  'signup',
  ({ givenName, surname, username, password, email }) => {
    cy.visit('/signup')
    cy.get('input[name="givenName"]').type(givenName)
    cy.get('input[name="surname"]').type(surname)
    cy.get('input[name="username"]').type(username)
    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password)
    cy.get('input[name="confirmpassword"]').type(password)
    cy.get('button[type="button"]').click({ force: true })
    cy.contains('User has been created successfully!')
  },
)
//
//
// -- This is a child command --
// Cypress.Commands.add("drag", { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add("dismiss", { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite("visit", (originalFn, url, options) => { ... })
