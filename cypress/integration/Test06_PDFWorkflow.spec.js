const {
  admin,
  organisation,
  chapterProcessedBook,
  workflows,
} = require('../support/credentials')

describe('Testing PDF workflow', () => {
  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('creating an organisation with PDF workflow', () => {
    cy.addOrganisation(
      organisation,
      workflows[0],
      'name="settings.type.publisher"',
    )
  })

  it('creating a chapter processed book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      chapterProcessedBook.title,
      workflows[0].name,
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

  it('metadata updates', () => {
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

    cy.updateChapterProcessedMetadata(
      false,
      organisation.name,
      chapterProcessedBook.title,
    )
  })

  it('Checking updated metadata', () => {
    cy.checkChapterProcessedMetadata(
      false,
      organisation.name,
      chapterProcessedBook.title,
    )
  })

  it('book settings update', () => {
    cy.updateChapterProcessedSettings(
      false,
      organisation.name,
      chapterProcessedBook.title,
    )
  })

  it('checking if the values are retained', () => {
    cy.checkChapterProcessedSettings(
      false,
      organisation.name,
      chapterProcessedBook.title,
    )
  })

  it('checking files tab in book manager', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookUpload"]').click()

    cy.get('[type="file"]').attachFile(
      '/pdfwf/chapterProcessed/eh0072_3dprinting.pdf',
    )

    cy.get('[data-test-id="book-uplaod"]').click()

    cy.contains('div', 'New Upload').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.log('Source')

    cy.get('[data-test-id="upload-source-input"]').attachFile(
      'Type_of_Document_You_Wish_to_Create.docx',
    )

    cy.get(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
      'Filename does not match previous version (eh0072_3dprinting.pdf)',
    )

    cy.get('[data-test-id="source-remove-btn"]').click()
    cy.contains('Source').click()

    // cy.contains('Converted').click()
    cy.log('converted')

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      'Type_of_Document_You_Wish_to_Create.docx',
    )

    cy.get(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
      'Filename should be eh0072_3dprinting.xml',
    )

    cy.get('[data-test-id="converted-remove-btn"]').click()

    cy.contains('Converted').click()

    cy.contains('Bookshelf Display PDFs').click()
    cy.log('Bookshelf PDFs validation')

    // cy.get('[data-test-id="upload-displayPDFs-input"]').attachFile([
    //   'Type document.docx',
    //   'Type$doc.docx',
    // ])

    // cy.contains(
    //   '[data-test-id="Type document.docx"]',
    //   'Filenames must not contain spaces',
    // )

    // cy.contains(
    //   '[data-test-id="Type$doc.docx"]',
    //   'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    // )

    // cy.get('[data-test-id="bookshelf-display-pdfs-remove-btn"]').click()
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

    cy.get('[data-test-id="preview-tab"]').click()
    cy.get('[data-test-id="show-feedback"]').click()
    cy.get('[data-test-id="file-input-feedback"]').attachFile('ack.docx')
    cy.get('[data-test-id="send-feedback"]').click()
    cy.get('[data-test-id="files-tab"]').click()
    cy.contains('Review').click()
    cy.contains('div', 'ack.docx')
  })

  it('uploading converted file and checking metadata', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()

    cy.contains('div', 'New Upload').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      '/pdfwf/chapterProcessed/eh0072_3dprinting.xml',
    )

    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForSave',
    )

    cy.get('[data-test-id="converted-save-btn"]').click()
    cy.wait('@waitForSave')

    cy.get('[data-test-id="preview-tab"]').click()
    cy.get('[data-test-id="metadata-tab"]').click()

    cy.get('[name="title"]').should(
      'have.value',
      'An Overview of Clinical Applications of 3-D Printing and Bioprinting',
    )

    cy.get('[name="subTitle"]').should(
      'have.value',
      'clininal application subtitle',
    )

    cy.get('[name="altTitle"]').should(
      'have.value',
      'clinical application alternative',
    )

    cy.get('[name="label"]').should('have.value', '175')
    cy.get('[name="language"]').should('have.value', 'en')

    cy.get(
      '[data-test-id="date-of-publication"] input[placeholder="MM"]',
    ).should('have.value', '11')

    cy.get(
      '[data-test-id="date-of-publication"] input[placeholder="DD"]',
    ).should('have.value', '09')

    cy.get(
      '[data-test-id="date-of-publication"] input[placeholder="YYYY"]',
    ).should('have.value', '2020')

    cy.get('[data-test-id="date-created"] input[placeholder="MM"]').should(
      'have.value',
      '11',
    )

    cy.get('[data-test-id="date-created"] input[placeholder="DD"]').should(
      'have.value',
      '21',
    )

    cy.get('[data-test-id="date-created"] input[placeholder="YYYY"]').should(
      'have.value',
      '2013',
    )

    cy.get('[data-test-id="date-updated"] input[placeholder="MM"]').should(
      'have.value',
      '4',
    )

    cy.get('[data-test-id="date-updated"] input[placeholder="DD"]').should(
      'have.value',
      '16',
    )

    cy.get('[data-test-id="date-updated"] input[placeholder="YYYY"]').should(
      'have.value',
      '2020',
    )

    cy.get('[data-test-id="date-revised"] input[placeholder="MM"]').should(
      'have.value',
      '8',
    )

    cy.get('[data-test-id="date-revised"] input[placeholder="DD"]').should(
      'have.value',
      '20',
    )

    cy.get('[data-test-id="date-revised"] input[placeholder="YYYY"]').should(
      'have.value',
      '2020',
    )

    cy.get('[name="authors[0].surname"]').should('have.value', 'Mason')
    cy.get('[name="authors[0].givenName"]').should('have.value', 'Jeff')

    cy.get('[name="authors[1].surname"]').should('have.value', 'Visintini')
    cy.get('[name="authors[1].givenName"]').should('have.value', 'Sarah')

    cy.get('[name="authors[2].surname"]').should('have.value', 'Quay')
    cy.get('[name="authors[2].givenName"]').should('have.value', 'Teo')
  })

  it('check versions,delete supplementary files and images ', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.contains('div', 'New Upload').click()
    cy.get('[data-test-id="files-tab"]').click()
    cy.contains('Source').click()
    cy.contains('Converted').click()
    cy.contains('Supplementary').click()
    cy.get('[data-test-id="upload-supplementary-input"]').attachFile('ack.docx')

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForUpload')

    cy.get('[data-test-id="supplementary-save-btn"]').click()
    cy.wait('@waitForUpload')
    cy.contains('[aria-rowindex="1"] [aria-colindex="3"]', 'V1.1')
    cy.get('[data-test-id="upload-supplementary-input"]').attachFile('ack.docx')

    cy.get('[data-test-id="supplementary-save-btn"]').click()
    cy.wait('@waitForUpload')

    cy.contains('[aria-rowindex="1"] [aria-colindex="3"]', 'V1.2')
    cy.contains('button', 'Show all versions').click()
    cy.contains('[aria-rowindex="1"] [aria-colindex="3"]', 'V1.2')
    cy.contains('[aria-rowindex="2"] [aria-colindex="3"]', 'V1.1')
    cy.get('[data-test-id="book-comp-delete"]').click()
    cy.contains('Current Version (V2)').click()
    cy.get('[id=react-select-2-option-1]').click()
    cy.get('[data-test-id="confirm"]').click()
    cy.contains('No files available')
    cy.contains('Supplementary').click()
    cy.contains('Images').click()
    cy.get('[data-test-id="upload-images-input"]').attachFile('img12.png')
    cy.get('[data-test-id="images-save-btn"]').click()
    cy.wait('@waitForUpload')
    cy.contains('[aria-rowindex="1"] [aria-colindex="4"]', 'V1.1')
    cy.get('[data-test-id="upload-images-input"]').attachFile('img12.png')

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForUpload1')

    cy.get('[data-test-id="images-save-btn"]').click()
    cy.wait('@waitForUpload1')

    cy.contains('button', 'Show all versions').click()
    cy.contains('button', 'Show all versions').click()

    cy.contains('[aria-rowindex="1"] [aria-colindex="4"]', 'V1.2')
    cy.contains('[aria-rowindex="2"] [aria-colindex="4"]', 'V1.1')

    cy.get('[data-test-id="book-comp-delete"]').click()
    cy.contains('Current Version (V2)').click()
    cy.get('#react-select-3-option-1').click()
    cy.get('[data-test-id="confirm"]').click()
    cy.contains('No files available')
  })
})
