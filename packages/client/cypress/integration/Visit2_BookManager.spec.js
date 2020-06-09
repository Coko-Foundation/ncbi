/* eslint-disable no-undef */
const { admin, book, organisation } = require('../support/credentials')

describe('Book Manager', () => {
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
