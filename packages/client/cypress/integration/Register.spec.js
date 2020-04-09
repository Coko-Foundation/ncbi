const { user } = require('../support/credentials')
/* eslint-disable no-undef */

describe('Ncbi Register  ', () => {
  it('Loads sign-up page', () => {
    cy.visit('/signup')
    cy.contains('Sign up')
  })

  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/createAdmin.js')
  })
  it('Creates a user', () => {
    cy.visit('/signup')

    cy.get('input[name="username"]').type(user.username)
    cy.get('input[name="email"]').type(user.email)
    cy.get('input[name="password"]').type(user.password)
    cy.get('input[name="confirmpassword"]').type(user.password)
    cy.get('.select__control').click()
    cy.get('.select__control').click()
    cy.get('button[type="submit"]').click()

    // cy.contains('User has been created successfully!')
  })

  it('Fails if required fields not filled in', () => {
    cy.visit('/signup')

    cy.get('input[name="username"]')
      .focus()
      .blur()
    cy.get('input[name="email"]')
      .focus()
      .blur()
    cy.get('input[name="password"]')
      .focus()
      .blur()
    cy.get('button[type="submit"]').click()

    cy.contains('Sign up')
  })
})
