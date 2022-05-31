import {
  admin,
  completeBook,
  organisation,
  workflows,
} from '../support/credentials'

describe('Test for PDF compolete books', () => {
  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('Creating an organisation with PDF wokflow', () => {
    cy.addOrganisation(
      organisation,
      workflows[0],
      'name="settings.type.publisher"',
    )
  })

  it('Creating a PDF complete book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      completeBook.title,
      workflows[0].name,
      'Complete books and documents',
    )
  })

  it('checking files tab in book manager', () => {
    cy.contains(organisation.name).click()
    cy.contains(completeBook.title).click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.log('Source')

    cy.get('[data-test-id="upload-source-input"]').attachFile([
      'Type_of_Document_You_Wish_to_Create.docx',
      'Type$doc.docx',
      '1typedoc.docx',
      'Type document.docx',
    ])

    cy.get(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="Type document.docx"]',
      'Filenames must not contain spaces',
    )

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )

    cy.contains(
      '[data-test-id="1typedoc.docx"]',
      'The filename can not start with number',
    )

    cy.get('[data-test-id="source-remove-btn"]').click()
    cy.contains('Source').click()

    cy.log('converted')

    // No validations for converted files

    cy.contains('Converted').click()

    cy.contains('Bookshelf Display PDFs').click()
    cy.log('Bookshelf PDFs validation')

    cy.get('[data-test-id="upload-displayPDFs-input"]').attachFile([
      'Type document.docx',
      'Type$doc.docx',
    ])

    // cy.contains(
    //   '[data-test-id="Type document.docx"]',
    //   'Filenames must not contain spaces',
    // )

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )

    cy.get('[data-test-id="bookshelf-display-pdfs-remove-btn"]').click()
    cy.contains('Bookshelf Display PDFs').click()

    cy.contains('Supplementary').click()
    cy.log('supplementary')
    cy.get('[data-test-id="upload-supplementary-input"]').scrollIntoView()

    cy.get('[data-test-id="upload-supplementary-input"]').attachFile([
      'Type document.docx',
      'Type$doc.docx',
    ])

    cy.contains(
      '[data-test-id="Type document.docx"]',
      'Filenames must not contain spaces',
    )

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )

    cy.get('[data-test-id="supplementary-remove-btn"]').click()

    cy.contains('Supplementary').click()

    cy.contains('Images').click()

    cy.log('supplementary')
    cy.get('[data-test-id="upload-images-input"]').scrollIntoView()

    cy.get('[data-test-id="upload-images-input"]').attachFile([
      'Type document.docx',
      'Type$doc.docx',
    ])

    cy.contains(
      '[data-test-id="Type document.docx"]',
      'Filenames must not contain spaces',
    )

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )

    cy.get('[data-test-id="images-remove-btn"]').click()
    cy.contains('Images').click()

    cy.contains('Support').click()
    cy.log('support')

    cy.get('[data-test-id="upload-support-input"]').attachFile([
      'Type document.docx',
      'Type$doc.docx',
    ])

    cy.contains(
      '[data-test-id="Type document.docx"]',
      'Filenames must not contain spaces',
    )

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )

    cy.get('[data-test-id="support-remove-btn"]').click()
    cy.contains('Support').click()
  })

  it('Update settings', () => {
    cy.updateCompleteBookSettings(false, organisation.name, completeBook.title)
  })

  it('check settings', () => {
    cy.checkCompleteBookSettings(false, organisation.name, completeBook.title)
  })

  it('uploading converted file and checking metadata', () => {
    cy.contains(organisation.name).click()
    cy.contains(completeBook.title).click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      '/pdfwf/wholebook/rethinking.xml',
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForUpload')

    cy.get('[data-test-id="converted-save-btn"]').click()
    cy.wait('@waitForUpload')
    cy.wait('@waitForUpload')
    cy.wait('@waitForUpload')
    cy.wait('@waitForUpload')

    cy.get('[data-test-id="preview-tab"]').click()
    cy.get('[data-test-id="bookMetadata"]').click()

    cy.get('[name="title"]').should('have.value', 'Rethinking Moral Status')

    cy.get('[name="subtitle"]').should(
      'have.value',
      'rethinking moral status subtitle',
    )

    cy.get('[name="alternativeTitle"]').should(
      'have.value',
      'Rethinking moral staus alt title',
    )

    cy.get('[name="edition"]').should('have.value', '10')

    cy.get('[name="publisherName"]').should(
      'have.value',
      'Oxford University Press',
    )

    cy.get('[name="publisherLocation"]').should('have.value', 'Oxford (UK)')

    cy.get('[data-test-id="publication-date"] input[placeholder="MM"]').should(
      'have.value',
      '08',
    )

    cy.get(
      '[data-test-id="publication-date"] input[placeholder="YYYY"]',
    ).should('have.value', '2021')
  })
})
