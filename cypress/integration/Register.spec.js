// const { user } = require('../support/credentials')

describe('Ncbi Register  ', () => {
  it('Loads sign-up page', () => {
    cy.visit({ url: '/signup', options: { log: true, failOnStatusCode: true } })

    // eslint-disable-next-line jest/valid-expect-in-promise
    cy.window().then(win => {
      // eslint-disable-next-line no-console
      console.log(win)
      // win is the remote window
      // of the page at: http://localhost:8080/app
    })

    // eslint-disable-next-line no-console
    console.log('---------------------')
    cy.document().debug()
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    // cy.url().should('eq', `${Cypress.config().baseUrl}/signup`)
    // eslint-disable-next-line no-console
    // cy.get('body', { timeout: 20000 }).debug()
    cy.contains('Register', { timeout: 20000 }).debug()
  })

  // it('Creates a user', () => {
  //   cy.visit('/signup')
  //   // eslint-disable-next-line cypress/no-unnecessary-waiting
  //   cy.get('input[name="givenName"]', { timeout: 10000 }).type(user.givenName)
  //   cy.get('input[name="surname"]').type(user.surname)
  //   cy.get('input[name="username"]').type(user.username)
  //   cy.get('input[name="email"]').type(user.email)
  //   cy.get('input[name="password"]').type(user.password)
  //   cy.get('input[name="confirmpassword"]').type(user.password)

  //   // cy.get('.basic-single').click()
  //   cy.get('button[type="button"]').click({ force: true })

  //   cy.contains('User has been created successfully!')
  // })

  // it('Fails if required fields not filled in', () => {
  //   cy.visit('/signup')

  //   cy.get('input[name="username"]').focus().blur()
  //   cy.get('input[name="email"]').focus().blur()
  //   cy.get('input[name="password"]').focus().blur()
  //   cy.get('button[type="button"]').should('be.disabled')
  //   cy.get('button[type="button"]').click({ force: true })

  //   cy.contains('Register')
  // })
})
