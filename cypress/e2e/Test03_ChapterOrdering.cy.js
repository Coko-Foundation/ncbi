/* eslint-disable jest/no-commented-out-tests */
import { admin, organisation, workflows } from '../support/credentials'
import { aliasQuery } from '../utils/graphql-test-utils'

describe('Creating a new chapter-processed Word book', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')
  })

  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('creating an organisation with word wokflow', () => {
    cy.addOrganisation(
      organisation,
      workflows[1],
      'name="settings.type.publisher"',
    )
  })

  it('creating an Word chapter processed book', () => {
    cy.contains(organisation.name).click()
    cy.addBook('Order chapters book', workflows[1].name, 'Individual chapters')
  })

  it('Adding first chapter', () => {
    cy.contains(organisation.name).click()
    cy.contains('Order chapters book').click()
    cy.get('[data-test-id="bookUpload"]').click()
    cy.get('input[type="file"]').attachFile(['chapter_02.docx'])
    cy.get('button[data-test-id="book-uplaod"]').click()

    cy.contains('Untitled').click()
    cy.get('div[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile([
      'chapter_02.xml',
    ])

    cy.contains('Save').click()
  })

  it('Adding second chapter', () => {
    cy.contains(organisation.name).click()
    cy.contains('Order chapters book').click()
    cy.get('[data-test-id="bookUpload"]').click()
    cy.get('input[type="file"]').attachFile(['chapter_03.docx'])
    cy.get('button[data-test-id="book-uplaod"]').click()

    cy.contains('Untitled').click()
    cy.get('div[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile([
      'chapter_03.xml',
    ])

    cy.contains('Save').click()
  })

  it('Adding third chapter', () => {
    cy.contains(organisation.name).click()
    cy.contains('Order chapters book').click()
    cy.get('[data-test-id="bookUpload"]').click()
    cy.get('input[type="file"]').attachFile(['chapter_01.docx'])
    cy.get('button[data-test-id="book-uplaod"]').click()

    cy.contains('Untitled').click()
    cy.get('div[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile([
      'chapter_01.xml',
    ])

    cy.contains('Save').click()
  })
})

describe('Ordering chapters', () => {
  beforeEach(() => {
    cy.intercept('POST', 'http://localhost:3000/graphql', req => {
      // Queries
      aliasQuery(req, 'getBookComponent')
    })

    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
    cy.contains(organisation.name).click()
    cy.contains('Order chapters book').click()
  })

  it('Ordering by Title', () => {
    cy.wait('@gqlgetBookComponentQuery')
    cy.get('[data-test-id="bookSettings"]').click()
    cy.get('[data-test-id="order-chapters-select"]').type('A > Z{enter}')
    cy.get('[data-test-id="save-book-settings"]').click()
  })

  /* it('Validate Order by Title', () => {
    cy.get('[data-test-id="body"]:first').contains('B sample chapter')

    cy.get('[data-test-id="chapter-title-C sample chapter"]').contains(
      'C sample chapter',
    )

    cy.get('[data-test-id="New title for chapter 1-wrapper"]').contains(
      'New title for chapter 1',
    )
  }) */

  it('Ordering by chapter-numbering', () => {
    cy.wait('@gqlgetBookComponentQuery')
    cy.get('[data-test-id="bookSettings"]').click()
    cy.get('[data-test-id="order-chapters-select"]').type('Chapter {enter}')
    cy.get('[data-test-id="save-book-settings"]').click()
  })
})
