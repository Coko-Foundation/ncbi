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
})

Cypress.Commands.add('logout', () => {
  cy.get('.sc-kGXeez').contains('Logout').click()
  //   cy.url().contains(`${Cypress.config().baseUrl}/login`)
})

Cypress.Commands.add('addUser', user => {
  cy.visit('/signup')
  cy.get('[name="givenName"]').type(user.givenName)
  cy.get('[name="surname"]').type(user.surname)
  cy.get('[name="username"]').type(user.username)
  cy.get('[name="email"]').type(user.email)
  cy.get('[name="password"]').type(user.password)
  cy.get('[name="confirmpassword"]').type(user.password)

  cy.intercept({
    method: 'POST',
    url: 'http://localhost:3000/graphql',
  }).as('waitForRegister')

  cy.contains('button', 'Register').click()
  cy.wait('@waitForRegister')
  cy.contains('div', 'User has been created successfully!')
})

Cypress.Commands.add(
  'addOrganisation',
  (
    organisation,
    workflow = null,
    bookShelfType = 'name="settings.type.funder"',
    collectionType = 'name="settings.collections.funded"',
  ) => {
    cy.get('button[data-test-id="create-new-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation.name)
    cy.get('input[name="abbreviation"]').type(organisation.abbreviatedName)
    cy.get(`input[${bookShelfType}]`).click({ force: true })
    cy.get(`input[${collectionType}]`).click({ force: true })

    if (workflow) {
      cy.get(`input[${workflow.selector}]`).click({ force: true })
    }

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForOrgcreation')

    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.wait('@waitForOrgcreation')
    cy.contains(organisation.name)
  },
)

Cypress.Commands.add(
  'addBook',
  (bookTitle, wfName, bookType, collectionName = '') => {
    cy.get('[data-test-id="create-new-book"]').click()
    cy.get('[name="title"]').type(bookTitle)
    cy.contains('span', wfName).click({ force: true })
    cy.contains('span', bookType).click()

    cy.get('[data-test-id="collection-select"]').type(
      `${collectionName} {enter}`,
    )

    cy.get('[data-test-id="next-step"]').click({ force: true })

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql*',
    }).as('createBook')

    cy.contains('button', 'Yes, create book').click()
    cy.wait('@createBook')

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql*',
    }).as('waitForSave')

    cy.get('[data-test-id="save-settings"]').click({ force: true })
    cy.wait('@waitForSave')
  },
)

Cypress.Commands.add('addCollection', (title, publisher, location) => {
  cy.get('button[data-test-id="create-new-collection"]').click()
  cy.get('[data-test-id="collection-type"]').click()
  cy.contains('div', 'Book Series Collection').click()
  cy.get('.ProseMirror').type(title)
  cy.get('[name="publisherName"]').type(publisher)
  cy.get('[name="publisherLocation"]').type(location)
  cy.get('[data-test-id="chapterProcessedSourceType-select"]').scrollIntoView()

  cy.get('[data-test-id="pubdate-type-select"]').type(
    `Print publication range {enter}`,
  )

  cy.get('[color="#8a8383"]').click()
  cy.get('[data-test-id="wholeBookSourceType-select"]').type(`Book {enter}`)
  cy.contains('div', 'Book').click()

  cy.get('[data-test-id="chapterProcessedSourceType-select"]').type(
    `Book {enter}`,
  )

  cy.contains('div', 'Book').click()

  cy.intercept({
    method: 'POST',
    url: 'http://localhost:3000/graphql',
  }).as('waitForCollection')

  cy.contains('button', 'Next').click()
  cy.wait('@waitForCollection')
  // cy.contains("div",title);
  cy.get('[data-test-id="order-books-by"]').scrollIntoView()
  cy.get('[data-test-id="order-books-by"]').type(`Title {enter}`)
  cy.contains('button', 'Submit').click()
})
