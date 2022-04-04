/* eslint-disable jest/no-commented-out-tests */
const { admin, organisation } = require('../support/credentials')

describe('System Admin pages (Organisation)', () => {
  //   before(() => {
  //     cy.exec('node ./scripts/truncateDB.js')
  //     cy.exec('node ./scripts/seeds/index.js')
  //   })

  beforeEach(() => {
    cy.login(admin)
    cy.visit('/dashboard')
    cy.url().should('eq', `${Cypress.config().baseUrl}/dashboard`)
    cy.contains('div', 'Organizations').click()
  })

  it('Validates create of organisation', () => {
    // this needs to select tab based on test id
    cy.contains('Organizations').click({ force: true })
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').focus().blur()
    cy.get('input[name="abbreviation"]').focus().blur()
    cy.get('input[name="settings.type.funder"]').should('have.value', 'false')

    cy.get('input[name="settings.type.publisher"]').should(
      'have.value',
      'false',
    )

    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains('Name is required')
    cy.contains('Abbreviated name is required')
    cy.get('button[data-test-id="cancel-new-organisation"]').click()
  })

  it('Creates new organisation ', () => {
    cy.addOrganisation(organisation, admin.username)
  })
  // it('Searches organisation ', () => {
  //   cy.addOrganisation(organisation2.abbreviatedName,admin.username);
  //   cy.get('[data-test-id="search"]').type(organisation2.name)
  //   cy.get('[role="grid"]').contains(organisation2.name)
  //   cy.get('[role="grid"]').should('not.contain', organisation.name)
  // })
})
