import {
  admin,
  completeBook,
  organisation,
  workflows,
} from '../support/credentials'

describe('Testing XML workflow', () => {
  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('Creating an organisation with XML wokflow', () => {
    cy.addOrganisation(
      organisation,
      workflows[2],
      'name="settings.type.publisher"',
    )
  })

  it('Creating an XML complete book', () => {
    // cy.contains(organisation.name).click()
    cy.contains('TestOrganisation459').click()

    cy.addBook(
      'CompleteBook459',
      workflows[2].name,
      'Complete books and documents',
    )
  })

  it('Updating book settings', () => {
    // This needs fixing
    /*
    cy.updateChapterProcessedSettings(
      false,
      organisation.name,
      completeBook.title,
    )
    */
  })

  it('Checking if the values are retained', () => {
    // This needs fixing
    cy.checkChapterProcessedSettings(
      false,
      organisation.name,
      completeBook.title,
    )
  })

  it('Updating book team', () => {
    /* There is nothing here yet */
  })
})

describe('Files Tab Upload', () => {
  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('Validating filenames for Source files', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-source-input"]').attachFile([
      'Type document.docx',
      '26119.xml',
      'Type$doc.docx',
    ])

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

    cy.get('[data-test-id="26119.xml"]').scrollIntoView()

    cy.contains('[data-test-id="26119.xml"]', 'Ready for Upload')
  })

  it('Uploading Source file', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-source-input"]').attachFile(['ukhta2501.xml'])
    cy.get('button[data-test-id="source-save-btn"]').click()

    cy.contains('add tag').type('main_xml{enter}')
  })

  it('Uploading Bookshelf Display PDFs file', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-displayPDFs-input"]').attachFile([
      'pdf-chap.pdf',
    ])

    cy.contains('Bookshelf Display PDFs').click()
    cy.contains('Save').scrollIntoView().click()

    cy.contains('add tag').type('book_pdf{enter}')
  })

  it('Uploading a single file in Supplementary', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-supplementary-input"]').attachFile([
      'piroxicam.docx',
    ])

    cy.contains('Supplementary').click()
    cy.contains('Save').scrollIntoView().click()
  })

  it('Deleting a file from Supplementary', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.contains('Supplementary').click()

    cy.get('button[data-test-id="book-comp-delete"]').click()
    cy.get('button[data-test-id="confirm"]').click()
    cy.contains('No files available').scrollIntoView().click()
  })

  it('Uploading multiple Supplementary files', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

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
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-images-input"]').attachFile(['img13.jpg'])

    cy.contains('Images').click()
    cy.contains('Save').scrollIntoView().click()
  })

  it('Deleting a file from Images', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.contains('Images').click()

    cy.get('span[data-test-id="extended-icon-trash-2"]').click()
    cy.get('button[data-test-id="confirm"]').click()
    cy.contains('No files available').scrollIntoView().click()
  })

  it('Uploading Images', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-images-input"]').attachFile([
      'img13.jpg',
      'img12.png',
    ])

    cy.contains('Images').click()
    cy.contains('Save').scrollIntoView().click()
  })

  it('Uploading Converted file', () => {
    // cy.contains(organisation.name).click()
    // cy.contains(completeBook.title).click()

    cy.contains('TestOrganisation459').click()
    cy.contains('CompleteBook459').click()

    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile([
      'ukhta2501.bxml',
    ])

    cy.contains('Save').click()
  })
})
