const { user } = require('../support/credentials')

describe('Ncbi Register  ', () => {
  it('Loads sign-up page', () => {
    cy.visit('/signup')
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.screenshot()
    cy.url().should('eq', `${Cypress.config().baseUrl}/signup`)
    cy.contains('Register')
  })

  it('Creates a user', () => {
    cy.visit('/signup')
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(6000)
    cy.screenshot()
    cy.get('input[name="givenName"]').type(user.givenName)
    cy.get('input[name="surname"]').type(user.surname)
    cy.get('input[name="username"]').type(user.username)
    cy.get('input[name="email"]').type(user.email)
    cy.get('input[name="password"]').type(user.password)
    cy.get('input[name="confirmpassword"]').type(user.password)

    // cy.get('.basic-single').click()
    cy.get('button[type="button"]').click({ force: true })

    cy.contains('User has been created successfully!')
  })

  it('Fails if required fields not filled in', () => {
    cy.visit('/signup')

    cy.get('input[name="username"]').focus().blur()
    cy.get('input[name="email"]').focus().blur()
    cy.get('input[name="password"]').focus().blur()
    cy.get('button[type="button"]').should('be.disabled')
    cy.get('button[type="button"]').click({ force: true })

    cy.contains('Register')
  })
})
