import {
  admin,
  chapterProcessedBook,
  organisation,
  workflows,
} from '../support/credentials'

describe('Testing XML workflow', () => {
  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('creating an organisation with XML wokflow', () => {
    cy.addOrganisation(
      organisation,
      workflows[2],
      'name="settings.type.publisher"',
    )
  })

  it('creating an XML chapter processed book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      chapterProcessedBook.title,
      workflows[2].name,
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
})

describe('Files Tab - Upload check for all the sections', () => {
  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('Uploading Source files', () => {
    cy.contains(organisation.name).click()

    cy.contains(chapterProcessedBook.title).click()

    cy.get('button[data-test-id="bookUpload"]').click()

    cy.get('input[type="file"]').attachFile(['PB-0016-Bland.xml'])
    cy.get('button[data-test-id="book-uplaod"]').click()
  })

  it('Uploading Converted file', () => {
    cy.contains(organisation.name).click()

    cy.contains(chapterProcessedBook.title).click()

    cy.get('[data-test-id="body"]').click()
    cy.get('div[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile([
      'introduction.docx',
    ])

    cy.contains('Filename should be PB-0016-Bland.bxml')
    cy.contains('Remove').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile([
      'PB-0016-Bland.bxml',
    ])

    cy.contains('Save').click()
  })

  it('Uploading Bookshelf Display PDFs file', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()

    cy.get('[data-test-id="body"]').click()
    cy.get('div[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-displayPDFs-input"]').attachFile([
      'pdf-chap.pdf',
    ])

    cy.contains('Bookshelf Display PDFs').click()
    cy.contains('Save').scrollIntoView().click()
  })

  it('Uploading a single file in Supplementary', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()

    cy.get('[data-test-id="body"]').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-supplementary-input"]').attachFile([
      'piroxicam.docx',
    ])

    cy.contains('Supplementary').click()
    cy.contains('Save').scrollIntoView().click()
  })

  it('Deleting a file from Supplementary', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()

    cy.get('[data-test-id="body"]').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.contains('Supplementary').click()

    cy.get('button[data-test-id="book-comp-delete"]').click()
    cy.get('button[data-test-id="confirm"]').click()
    cy.contains('No files available').scrollIntoView().click()
  })

  it('Uploading multiple Supplementary files', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()

    cy.get('[data-test-id="body"]').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-supplementary-input"]').attachFile([
      'piroxicam.docx',
      'img12.png',
      'app5-Table3.pdf',
      'appg-et1.xlsx',
    ])

    cy.contains('Supplementary').click()
    cy.contains('Save').scrollIntoView().click()
  })

  it('Uploading one Image', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()

    cy.get('[data-test-id="body"]').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-images-input"]').attachFile(['img13.jpg'])

    cy.contains('Images').click()
    cy.contains('Save').scrollIntoView().click()
  })

  it('Deleting a file from Images', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()

    cy.get('[data-test-id="body"]').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.contains('Images').click()

    cy.get('span[data-test-id="extended-icon-trash-2"]').click()
    cy.get('button[data-test-id="confirm"]').click()
    cy.contains('No files available').scrollIntoView().click()
  })

  it('Uploading Images', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()

    cy.get('[data-test-id="body"]').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-images-input"]').attachFile([
      'img13.jpg',
      'img12.png',
    ])

    cy.contains('Images').click()
    cy.contains('Save').scrollIntoView().click()
  })
})
