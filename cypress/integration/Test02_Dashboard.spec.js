/* eslint-disable jest/no-commented-out-tests */
// const { admin, book, organisation } = require('../support/credentials')

// describe('Create Book workflow', () => {
//   before(() => {
//     cy.exec('node ./scripts/truncateDB.js')
//     cy.exec('node ./scripts/seeds/index.js')
//   })

//   it('Creates new organisation for testing book create', () => {
//     cy.login(admin)

//     cy.visit('/admin/organization')
//     cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)

//     cy.get('button[data-test-id="create-organisation"]').click()
//     cy.contains('New Organization')
//     cy.get('input[name="name"]').type(organisation.name)
//     cy.get('input[name="email"]').type(organisation.email)
//     cy.get('button[data-test-id="save-new-organisation"]').click()
//     cy.contains(organisation.name)
//   })

//   it('Visits the dashboard', () => {
//     cy.login(admin)
//     cy.contains('New')
//     cy.url().should('eq', `${Cypress.config().baseUrl}/`)
//   })

//   it('Opens book modal', () => {
//     cy.login(admin)
//     cy.contains('New')

//     cy.get('button')
//       .get('[data-test-id="create-from-dashboard"]')
//       .click()
//       .get('[data-test-id="newBook"]')
//       .click()

//     cy.contains('New Book')
//   })

//   it('Validates new book form', () => {
//     cy.login(admin)
//     cy.contains('New')

//     cy.get('button')
//       .get('[data-test-id="create-from-dashboard"]')
//       .click()
//       .get('[data-test-id="newBook"]')
//       .click()

//     cy.contains('New Book')

//     cy.get('[data-test-id="save-new-book"]').click()

//     cy.contains('Title is required')
//     cy.contains('Organization is required')
//     cy.contains('Conversion workflow is required')

//     // cy.get(':nth-child(8) > .Toggle__ToggleUI-sc-1rl240e-1').click()
//     // cy.get('[data-test-id="save-new-book"]').click()
//     // cy.contains('You must select at least one option')
//     // cy.get('input[name="settings.wholeBook"]')
//     //   .parent()
//     //   .click()

//     // cy.should('not.contain', 'You must select at least one option')

//     cy.get('input[name="title"]').type(book.title)
//     cy.should('not.contain', 'Title is required')

//     cy.get('.basic-single')
//       .type(organisation.name)
//       .type('{enter}')
//       .blur({ force: true })

//     cy.should('not.contain', 'Organization is required')

//     cy.get('.test-conversion-workflow').type('{enter}').blur({ force: true })

//     // cy.get('input[name="settings.chapterIndependently"]').should(
//     //   'have.value',
//     //   'true',
//     // )

//     // cy.get(':nth-child(6) > .Toggle__ToggleUI-sc-1rl240e-1').click()

//     // cy.get('input[name="settings.chapterIndependently"]').should(
//     //   'have.value',
//     //   'true',
//     // )

//     // cy.should('not.contain', 'Conversion  workflow  is required')
//   })

//   it('Creates new book and go to book manager page', () => {
//     cy.login(admin)
//     cy.contains('New')

//     cy.get('button')
//       .get('[data-test-id="create-from-dashboard"]')
//       .click()
//       .get('[data-test-id="newBook"]')
//       .click()

//     cy.contains('New Book')

//     cy.get('input[name="title"]').type(book.title)

//     cy.get('.basic-single')
//       // .type(organisation.name)
//       .type('{enter}')
//       .blur({ force: true })

//     cy.get('.test-conversion-workflow').type('{enter}').blur({ force: true })

//     cy.get('input[name="settings.chapterIndependently"]').should(
//       'have.value',
//       'true',
//     )

//     cy.get('[data-test-id="save-new-book"]').click({ force: true })

//     cy.get('.react-confirm-alert-button-group button:first').click({
//       force: true,
//     })

//     cy.contains(book.title)
//     cy.get('[aria-colindex="4"]:first').click()
//     cy.contains(book.title)
//   })
// })
