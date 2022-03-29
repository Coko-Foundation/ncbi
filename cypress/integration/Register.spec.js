const { generalUser } = require('../support/credentials')

describe('Ncbi Register  ', () => {
  it('Loads sign-up page', () => {
    cy.visit({ url: '/signup', options: { log: true, failOnStatusCode: true } })
    cy.contains('Register')
  })

  it('Creates a user', () => {
    cy.visit('/signup')
    cy.get('input[name="givenName"]').type(generalUser.givenName)
    cy.get('input[name="surname"]').type(generalUser.surname)
    cy.get('input[name="username"]').type(generalUser.username)
    cy.get('input[name="email"]').type(generalUser.email)
    cy.get('input[name="password"]').type(generalUser.password)
    cy.get('input[name="confirmpassword"]').type(generalUser.password)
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
