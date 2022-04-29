import {
  admin,
  chapterProcessedBook,
  organisation,
  workflows,
} from '../support/credentials'

describe('Testing word workflow', () => {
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

  it('creating a chapter processed book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      chapterProcessedBook.title,
      workflows[1].name,
      'Individual chapters',
    )
  })

  it('checking bulk uploads', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookUpload"]').click()

    cy.get('input[type="file"]').attachFile([
      'Type document.docx',
      'Type_of_Document_You_Wish_to_Create.docx',
      'Type$doc.docx',
    ])

    cy.get(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
      'The filename is too long. Filenames are limited to 20 characters',
    )

    cy.get('[data-test-id="Type document.docx"]').scrollIntoView()

    cy.contains(
      '[data-test-id="Type document.docx"]',
      'Filenames must not contain spaces',
    )

    cy.get('[data-test-id="Type$doc.docx"]').scrollIntoView()

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )
  })

  it('metadata form validation', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.get('[name="publisherName"]').scrollIntoView()
    cy.contains('div', 'Publisher name is required')
    cy.contains('div', 'Publisher location is required')
    cy.contains('div', 'Publication date type is required')
    cy.get('[data-test-id="ncbi-custom-metadata"]').scrollIntoView()
    cy.contains('div', 'Book source type is required')
  })

  it('metadata updates', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.get(`input[data-test-id="uploadcover"]`).attachFile('img12.png')
    cy.contains('[data-test-id="cover-filename"]', 'img12.png')
    cy.get('[data-test-id="subtitle"] div.ProseMirror').type('booksubtitle')

    cy.get('[data-test-id="alternative_title"] div.ProseMirror').type(
      'alternative title 1',
    )

    cy.get('input[name="issn"]').scrollIntoView()
    cy.get('input[name="edition"]').type('Edition')
    cy.get('input[name="volume"]').type('volume')
    cy.get('input[name="doi"]').type('doi')
    cy.get('input[name="isbn"]').type('isbn12')
    cy.get('input[name="issn"]').type('issn12')
    cy.get('input[name="publisherLocation"]').scrollIntoView()

    cy.get('input[data-test-id="uploadabstractgraphic"]').attachFile(
      'img13.jpg',
    )

    cy.contains('[data-test-id="abstractgraphic-filename"]', 'img13.jpg')
    cy.get('[data-test-id="abstract"] div.ProseMirror').type('abstract')
    cy.get('[name="publisherName"]').type('publisher name')
    cy.get('input[name="publisherLocation"]').type('pub location')

    cy.get('[data-test-id="publication-date-type-select"]').type(
      'Print publication {enter}',
    )

    cy.get('[data-test-id="ncbi-custom-metadata"]').scrollIntoView()
    cy.get('[data-test-id="bookSourceType-select"]').type('Book {enter}')
    cy.get('[data-test-id="extended-icon-crosshair"]').click({ multiple: true })
    cy.get('[data-test-id="license_statement"]').scrollIntoView()

    cy.get('[data-test-id="copyright_statement"] div.ProseMirror').type(
      'all rights reserved',
    )

    cy.get('[data-test-id="license_statement"] div.ProseMirror').type(
      ' licenced',
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForSave')

    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.wait('@waitForSave')
    cy.contains('div', 'Metadata were updated successfully')
  })

  it('Checking updated metadata', () => {
    cy.contains('TestOrganisation450').click()
    cy.contains('chapterProcessedBook450').click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.contains('[data-test-id="cover-filename"]', 'img12.png')
    cy.contains('[data-test-id="subtitle"] div.ProseMirror', 'booksubtitle')
    cy.contains('[data-test-id="alternative_title"]', 'alternative title 1')
    cy.get('input[name="issn"]').scrollIntoView()
    cy.get('input[name="edition"]').should('have.value', 'Edition')
    cy.get('input[name="volume"]').should('have.value', 'volume')
    cy.get('input[name="doi"]').should('have.value', 'doi')
    cy.get('input[name="isbn"]').should('have.value', 'isbn12')
    cy.get('input[name="issn"]').should('have.value', 'issn12')
    cy.get('input[name="publisherLocation"]').scrollIntoView()
    cy.contains('[data-test-id="abstractgraphic-filename"]', 'img13.jpg')
    cy.contains('[data-test-id="abstract"] div.ProseMirror', 'abstract')
    cy.get('[name="publisherName"]').should('have.value', 'publisher name')

    cy.get('input[name="publisherLocation"]').should(
      'have.value',
      'pub location',
    )

    cy.contains(
      '[data-test-id="publication-date-type-select"] div.css-1uccc91-singleValue',
      'Print publication',
    )

    cy.get('[data-test-id="ncbi-custom-metadata"]').scrollIntoView()

    cy.contains(
      '[data-test-id="bookSourceType-select"] div.css-1uccc91-singleValue',
      'Book',
    )

    cy.get('[data-test-id="extended-icon-crosshair"]').click({ multiple: true })
    cy.get('[data-test-id="license_statement"]').scrollIntoView()

    cy.contains(
      '[data-test-id="copyright_statement"] div.ProseMirror',
      'all rights reserved',
    )

    cy.contains(
      '[data-test-id="license_statement"] div.ProseMirror',
      'licenced',
    )
  })
})
