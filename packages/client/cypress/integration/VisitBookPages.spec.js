/* eslint-disable no-undef */
const { admin, book, organisation } = require('../support/credentials')

describe('Create Book workflow', () => {
  it('Visits the dashboard', () => {
    cy.login(admin)
    cy.contains('New')
    cy.url().should('eq', `${Cypress.config().baseUrl}/`)
  })

  it('Opens book modal', () => {
    cy.login(admin)
    cy.contains('New')

    cy.get('button')
      .get('[data-test-id="create-from-dashboard"]')
      .click()
      .get('[data-test-id="newBook"]')
      .click()
    cy.contains('New Book')
  })

  it('Validates new book form', () => {
    cy.login(admin)
    cy.contains('New')

    cy.get('button')
      .get('[data-test-id="create-from-dashboard"]')
      .click()
      .get('[data-test-id="newBook"]')
      .click()
    cy.contains('New Book')

    cy.get('[data-test-id="save-new-book"]').click()

    cy.contains('Title is required')
    cy.contains('Organization is required')
    cy.contains('Conversion  workflow  is required')

    cy.get(':nth-child(8) > .Toggle__ToggleUI-sc-1rl240e-1').click()
    cy.get('[data-test-id="save-new-book"]').click()
    cy.contains('You must select at least one option')
    cy.get('input[name="settings.completeBook"]')
      .parent()
      .click()

    cy.should('not.contain', 'You must select at least one option')

    cy.get('input[name="title"]').type(book.title)
    cy.should('not.contain', 'Title is required')

    cy.get('.select__control')
      .type(organisation.name)
      .type('{enter}')
      .blur({ force: true })
    cy.should('not.contain', 'Organization is required')

    cy.get('[role="listbox"] button')
      .click()
      .get('[role="option"]')
      .contains('Word to  XML')
      .click({ force: true })

    // cy.get('[role="listbox"] button')
    //   .click()
    //   .get('[role="option"]')
    //   .contains('Word to  XML')
    //   .click({ force: true })

    cy.get('input[name="settings.chapterIndependently"]').should(
      'have.value',
      'true',
    )

    cy.get(':nth-child(6) > .Toggle__ToggleUI-sc-1rl240e-1').click()

    cy.get('input[name="settings.chapterIndependently"]').should(
      'have.value',
      'true',
    )

    cy.should('not.contain', 'Conversion  workflow  is required')
  })

  it('Creates new book', () => {
    cy.login(admin)
    cy.contains('New')

    cy.get('button')
      .get('[data-test-id="create-from-dashboard"]')
      .click()
      .get('[data-test-id="newBook"]')
      .click()
    cy.contains('New Book')

    cy.get('input[name="title"]').type(book.title)

    cy.get('.select__control')
      .type(organisation.name)
      .type('{enter}')
      .blur({ force: true })

    cy.get('[role="listbox"] button')
      .click()
      .get('[role="option"]')
      .contains('Word to  XML')
      .click()

    cy.get('input[name="settings.chapterIndependently"]').should(
      'have.value',
      'true',
    )

    cy.get('[data-test-id="save-new-book"]').click()

    cy.contains(book.title)
    cy.logout()
  })
})
