import {
  admin,
  organisation,
  workflows,
  collection,
} from '../support/credentials'

describe('Check Metadata fields of a Collection', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')
  })

  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('Creating an organisation', () => {
    cy.addOrganisation(
      organisation,
      workflows[1],
      'name="settings.type.publisher"',
    )
  })

  it('Creating a collection', () => {
    cy.contains(organisation.name).click()

    cy.get('button[data-test-id="create-new-collection"]').click()
    cy.get('[data-test-id="collection-type"]').click()
    cy.get('.ProseMirror').click()
    cy.contains('div', 'Collection type is required')
    cy.get('[name="publisherName"]').focus().blur()
    cy.contains('div', 'Publisher name is required')
    cy.get('[name="publisherLocation"]').focus().blur()
    cy.get('[data-test-id="pubdate-type-select"]').click()
    cy.get('[data-test-id="wholeBookSourceType-select"]').click()

    cy.get(
      '[data-test-id="chapterProcessedSourceType-select"]',
    ).scrollIntoView()

    cy.get('input[data-test-id="start-month"]').focus().blur()
    cy.contains('div', 'Date of publication is required')
    cy.get('[data-test-id="chapterProcessedSourceType-select"]').click()
    cy.contains('button', 'Next').click({ force: true })
    cy.contains('div', 'Publication date type is required')
    cy.contains('div', 'Whole book source type is required')
    cy.contains('div', 'Chapter processed source type is required')
    cy.get('[data-test-id="collection-type"]').scrollIntoView()
    cy.contains('div', 'Title is required')
    cy.get('[data-test-id="collection-type"]').click()
    cy.contains('div', 'Book Series Collection').click()
    cy.get('.ProseMirror').type('testCollection')

    cy.get('[data-test-id="collection-type"]')
      .click({ force: true })
      .type('Funded{enter}')

    cy.get('[name="publisherName"]').type(collection.publisher)
    cy.get('[name="publisherLocation"]').type(collection.location)

    cy.get(
      '[data-test-id="chapterProcessedSourceType-select"]',
    ).scrollIntoView()

    cy.get('[data-test-id="pubdate-type-select"]').type(
      `Print publication range {enter}`,
    )

    cy.get('[data-test-id="start-month"]').type('06')
    cy.get('[data-test-id="start-year"]').type('2022')
    cy.get('[data-test-id="end-month"]').type('06')
    cy.get('[data-test-id="end-year"]').type('2022')

    cy.get('[data-test-id="wholeBookSourceType-select"]')
      .click({ force: true })
      .type(`Book{enter}`)

    cy.get('[data-test-id="chapterProcessedSourceType-select"]')
      .click({ force: true })
      .type(`Book{enter}`)

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForCollection')

    cy.get('[type="submit"]').click()
    cy.wait('@waitForCollection')
    // cy.contains("div",title);

    cy.get('[data-test-id="org-admin-or-editor-lock"]')
      .invoke('attr', 'color')
      .should('eq', 'black')

    cy.get('[name="requireApprovalByOrgAdminOrEditor"]').should(
      'have.value',
      'true',
    )

    cy.get('[name="openAccess"]').should('have.value', 'false')
    cy.get('[name="UKPMC"]').should('have.value', 'false')
    cy.get('input[name="publisherUrl"]').should('be.empty')
    cy.get('input[name="citationSelfUrl"]').should('be.empty')
    cy.get('input[name="groupBooksOnTOC"]').should('have.value', 'false')
    cy.get('[data-test-id="order-books-by"]').type(`Title {enter}`)
    cy.get('input[name="tocContributors"]').should('have.value', 'false')
    cy.get('input[name="tocFullBookCitations"]').should('have.value', 'false')
    cy.contains('button', 'Submit').click()
  })

  it('Checking Metadata of the Collection for the default values', () => {
    cy.contains(organisation.name).click()

    cy.contains('testCollection').click()
    cy.get('button[data-test-id="collectionMetadata"]').click()
    cy.contains('.ProseMirror', 'testCollection')
    cy.get('input[name="issn"]').should('be.empty')

    // check of abstract value missing

    cy.get('input[name="publisherName"]').should(
      'have.value',
      collection.publisher,
    )

    cy.get('input[name="publisherLocation"]').should(
      'have.value',
      collection.location,
    )

    cy.get('input[name="publicationDateType"]').should(
      'have.value',
      'pubr-print',
    )

    cy.get('[data-test-id="start-month"]').should('have.value', '06')
    cy.get('[data-test-id="start-year"]').should('have.value', '2022')
    cy.get('[data-test-id="end-month"]').should('have.value', '06')
    cy.get('[data-test-id="end-year"]').should('have.value', '2022')
    cy.get('input[name="sourceType"]').should('have.value', 'Collection')

    // The following elements are hidden and cannot check the value
    /* cy.get('[data-test-id="wholeBookSourceType-select"]').should(
      'have.value',
      'Book',
    )

    cy.get('[data-test-id="chapterProcessedSourceType-select"]').should(
      'have.value',
      'Book',
    ) */

    // Contributors check missing
    // Copyright statement check missing
    cy.get('[name="openAccessLicense"]').should('have.value', 'false')
    cy.get('[name="licenseType"]').should('be.empty')
  })

  it('Updating Metadata of the Collection', () => {
    cy.contains(organisation.name).click()

    cy.contains('testCollection').click()
    cy.get('button[data-test-id="collectionMetadata"]').click()
    cy.contains('.ProseMirror', 'testCollection')
    cy.get('input[name="issn"]').type('1111-0000')
    // Add Abstract missing
    cy.get('input[name="publisherName"]').clear().type('Pub Collection Name')

    cy.get('input[name="publisherLocation"]')
      .clear()
      .type('Pub Collection Location')

    cy.get('[data-test-id="publication-date-type-select"]').type(
      'Electronic{enter}',
    )

    cy.get('[data-test-id="start-month"]').clear().type('05')
    cy.get('[data-test-id="start-year"]').clear().type('2005')
    cy.get('[data-test-id="end-month"]').clear().type('10')
    cy.get('[data-test-id="end-year"]').clear().type('2006')

    /* Cannot click the following buttons
    cy.get('input[name="wholeBookSourceType"]')
      .click({ force: true })
      .type('Database{enter}')

    cy.get('input[name="chapterProcessedSourceType"]')
      .click({ force: true })
      .type('Report{enter}')
*/
    /*  "add-editor" is in two places
    // Adding Contributors
    cy.get('[data-test-id="add-editor"]').click()
    cy.get('[data-test-id="seriesEditors[0].surname"]').click().type('1')
    cy.get('[data-test-id="seriesEditors[0].givenName"]').click().type('Editor')
    cy.get('[data-test-id="seriesEditors[0].role"]').click().type('Role')
    // Adding Collaborative Authors
    cy.get('[data-test-id="add-editor"]').click()

    cy.get('[data-test-id="collaborativeAuthors[0].givenName"]')
      .click()
      .type('Author')

    // Copyright statement check missing
    cy.get('[data-test-id="open-access-license-lock"]').click()
    cy.get('input[name="openAccessLicense"]').click({ force: true })
    cy.get('[data-test-id="open-access-license-lock"]').click()
    
    // Can not be clicked
    cy.get('input[name="licenseType"]')
      .click({ force: true })
      .type('Other{enter}')
*/

    // Add data-test-id for Add note
    // Add data-test-id for Add note
    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForCollectionMetadata')

    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.wait('@waitForCollectionMetadata')
  })

  it('Checking Metadata of the Collection for the updated values', () => {
    cy.contains(organisation.name).click()

    cy.contains('testCollection').click()
    cy.get('button[data-test-id="collectionMetadata"]').click()
    cy.contains('.ProseMirror', 'testCollection')
    cy.get('input[name="issn"]').should('have.value', '1111-0000')

    // check of abstract value missing

    cy.get('input[name="publisherName"]').should(
      'have.value',
      'Pub Collection Name',
    )

    cy.get('input[name="publisherLocation"]').should(
      'have.value',
      'Pub Collection Location',
    )

    cy.get('input[name="publicationDateType"]').should(
      'have.value',
      'pubr-electronic',
    )

    cy.get('[data-test-id="start-month"]').should('have.value', '05')
    cy.get('[data-test-id="start-year"]').should('have.value', '2005')
    cy.get('[data-test-id="end-month"]').should('have.value', '10')
    cy.get('[data-test-id="end-year"]').should('have.value', '2006')
    cy.get('input[name="sourceType"]').should('have.value', 'Collection')

    // The following elements are hidden and cannot check the value
    /* cy.get('[data-test-id="wholeBookSourceType-select"]').should(
      'have.value',
      'Book',
    )

    cy.get('[data-test-id="chapterProcessedSourceType-select"]').should(
      'have.value',
      'Book',
    ) */

    // Contributors check missing
    // Copyright statement check missing
    cy.get('[name="openAccessLicense"]').should('have.value', 'false')
    cy.get('[name="licenseType"]').should('be.empty')
  })

  it('Testing different formats for Date of Publication', () => {
    cy.contains(organisation.name).click()

    cy.contains('testCollection').click()
    cy.get('button[data-test-id="collectionMetadata"]').click()
    cy.contains('.ProseMirror', 'testCollection')

    cy.get('[data-test-id="publication-date-type-select"]').type(
      'Electronic{enter}',
    )

    // Case null/null-null/null
    cy.clearCollectionPubDate()
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('Date of publication is required')

    // Case null/null-null/YEAR
    cy.get('[data-test-id="end-year"]').type('2000')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('The year the publication range starts is required')

    // Case null/null-MM/YEAR
    cy.get('[data-test-id="end-month"]').type('9')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('The year the publication range starts is required')

    // Case null/YEAR-MM/YEAR
    cy.get('[data-test-id="start-year"]').type('1999')

    cy.contains(
      'If a closing month for the range is provided, a start month must be provided too',
    )

    // Case null/YEAR-MM/null
    cy.get('[data-test-id="end-year"]').clear()
    cy.contains('If month is provided, year must be provided too')

    // Case null/null-MM/null
    cy.get('[data-test-id="start-year"]').clear()
    cy.contains('Year of publication is required')

    // Case null/YEAR-null/null
    cy.get('[data-test-id="end-month"]').clear()
    cy.get('[data-test-id="start-year"]').type('2000')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('Successfully updated metadata')

    // Case null/YEAR-null/YEAR
    cy.get('[data-test-id="end-year"]').type('2001')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('Successfully updated metadata')

    // Case MM/null-null/null
    cy.clearCollectionPubDate()
    cy.get('[data-test-id="start-month"]').type('12')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('The year the publication range starts is required')
    // cy.contains('Year of publication is required.')

    // Case MM/null-null/YEAR
    cy.get('[data-test-id="end-year"]').type('2001')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('If month is provided, year must be provided too')

    // Case MM/null-MM/YEAR
    cy.get('[data-test-id="end-month"]').type('4')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('If month is provided, year must be provided too')

    // Case MM/null-MM/null
    cy.get('[data-test-id="end-year"]').clear()
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('Year of publication is required')

    // Case MM/YEAR-null/null
    cy.clearCollectionPubDate()
    cy.get('[data-test-id="start-month"]').type('12')
    cy.get('[data-test-id="start-year"]').type('2000')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('Successfully updated metadata')

    // Case MM/YEAR-null/YEAR
    cy.get('[data-test-id="end-year"]').type('2001')
    cy.get('[data-test-id="save-collection-metadata"]').click()

    cy.contains(
      'If a start month for the range is provided, a closing month must be provided too',
    )

    // Case MM/YEAR-MM/null
    cy.get('[data-test-id="end-year"]').clear()
    cy.get('[data-test-id="end-month"]').type('12')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('If month is provided, year must be provided too')

    // Case MM/YEAR-MM/YEAR
    cy.get('[data-test-id="end-year"]').type('2001')
    cy.get('[data-test-id="save-collection-metadata"]').click()
    cy.contains('Successfully updated metadata')
  })
})

Cypress.Commands.add('clearCollectionPubDate', () => {
  cy.get('[data-test-id="start-month"]').clear()
  cy.get('[data-test-id="start-year"]').clear()
  cy.get('[data-test-id="end-month"]').clear()
  cy.get('[data-test-id="end-year"]').clear()
})
