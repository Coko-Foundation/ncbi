const { admin } = require('../support/credentials')

/* eslint-disable no-undef */
describe('Ncbi Sign in  ', () => {
  before(() => {
    cy.exec('node ./scripts/seeds/index.js')
  })
  it('Logs in the user succesfully ', () => {
    cy.visit('/login')

    cy.get('input[name="username"]').type(admin.username)
    cy.get('input[name="password"]').type(admin.password)
    cy.get('button[type="submit"]').click()

    cy.url().should('eq', `${Cypress.config().baseUrl}/`)

    cy.contains(admin.username)
  })

  it('Succesful Login redirects to correct page ', () => {
    cy.visit('/login?next=/myPage')

    cy.get('input[name="username"]').type(admin.username)
    cy.get('input[name="password"]').type(admin.password)
    cy.get('button[type="submit"]').click()

    cy.url().should('contain', `/myPage`)
  })

  it('Doesn`t logs in the user with wrong credentials', () => {
    cy.visit('/login')

    cy.get('input[name="username"]').type(admin.username)
    cy.get('input[name="password"]').type(`-----`)
    cy.get('button[type="submit"]').click()

    cy.url().should('eq', `${Cypress.config().baseUrl}/login`)
    cy.contains('Wrong username or password.')
  })
})
