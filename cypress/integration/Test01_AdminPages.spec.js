/* eslint-disable jest/no-commented-out-tests */
const {
  admin,
  organisation,
  organisation2,
  workflows,
  completeBook,
  chapterProcessedBook,
} = require('../support/credentials')

describe('System Admin pages (Organisation)', () => {
  //   before(() => {
  //     cy.exec('node ./scripts/truncateDB.js')
  //     cy.exec('node ./scripts/seeds/index.js')
  //   })
  const wfIndex = Math.floor(Math.random() * (2 - 0 + 1)) + 0

  beforeEach(() => {
    cy.login(admin)
    cy.visit('/dashboard')
    cy.url().should('eq', `${Cypress.config().baseUrl}/dashboard`)

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('getOrganisations')

    cy.contains('div', 'Organizations').click()
    cy.wait('@getOrganisations')
  })

  it('Validates create of organisation', () => {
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

  it('Creating a new organisation ', () => {
    cy.addOrganisation(organisation)
  })

  it('Searching a organisation ', () => {
    cy.addOrganisation(organisation2)
    cy.get('[placeholder="Search"]').type(organisation2.name)
    cy.get('[role="grid"]').contains(organisation2.name)
    cy.get('[role="grid"]').should('not.contain', organisation.name)
  })

  it('Updating collection settings', () => {
    cy.contains(organisation.name).click()
    cy.contains('div', 'Settings').click()
    cy.get(`[${workflows[wfIndex].selector}]`).click({ force: true })

    cy.get('input[name="settings.collections.funded"]').click({ force: true })

    cy.get('input[name="settings.collections.bookSeries"]').click({
      force: true,
    })

    cy.get('input[name="settings.type.funder"]').click({ force: true })
    cy.get('input[name="settings.type.publisher"]').click({ force: true })

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForSave')

    cy.get('[data-test-id="save-edit-organisation"]').click({ force: true })
    cy.wait('@waitForSave')
    cy.contains('.notification-title', 'Success')

    cy.contains(
      '.notification-container-top-right',
      'Organization was updated succesfully',
    )
  })

  it('Checking the collection settings are retained', () => {
    cy.contains(organisation.name).click()
    cy.contains('div', 'Settings').click()
    cy.get(`[${workflows[wfIndex].selector}]`).should('have.value', 'true')

    cy.get('input[name="settings.collections.bookSeries"]').should(
      'have.value',
      'true',
    )

    cy.get('input[name="settings.type.publisher"]').should('have.value', 'true')
  })

  // it("Select and Delete all",()=>{
  //   cy.get('div[data-test-id="select-all"]').click()
  //   cy.get('[data-test-id="bulk-delete-organisations"]').click()
  //   cy.contains("h4","Are you sure you want to delete organizations?");
  //   cy.get('[data-test-id="confirmation-confirm"]').click();
  //   cy.contains(".notification-title","Success")
  //   cy.contains(".notification-container-top-right","Organizations were deleted");
  // });

  it('validating create book form', () => {
    cy.contains(organisation.name).click()
    cy.contains('button', 'New Book').click()
    cy.get('[name="title"]').focus().blur()
    cy.contains('div', 'Title is required')
    cy.log(workflows[wfIndex].name)

    workflows[wfIndex].name !== 'Word'
      ? cy.contains('span', 'Word').should('have.attr', 'disabled')
      : cy.contains('span', 'Word').should('not.have.attr', 'disabled')

    workflows[wfIndex].name !== 'PDF'
      ? cy.contains('span', 'PDF').should('have.attr', 'disabled')
      : cy.contains('span', 'PDF').should('not.have.attr', 'disabled')

    workflows[wfIndex].name !== 'XML'
      ? cy.contains('span', 'XML').should('have.attr', 'disabled')
      : cy.contains('span', 'XML').should('not.have.attr', 'disabled')

    cy.contains('button', 'Next').click()
    cy.contains('div', 'Conversion workflow is required')
    cy.contains('div', 'Submission type is required')
  })

  it('creating a complete book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      completeBook.title,
      workflows[wfIndex].name,
      'Complete books and documents',
    )
  })

  it('creating a chapter processed book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      chapterProcessedBook.title,
      workflows[wfIndex].name,
      'Individual chapters',
    )
  })
  // it("Checking the complete book",()=>{
  //   cy.contains(organisation.name).click()
  //   cy.contains("div",completeBook.title);
  //   cy.contains("div",organisation.name);
  // })
})
