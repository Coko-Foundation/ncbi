/* eslint-disable no-undef */
const {
  admin,
  book,
  organisation,
  testUserBookTeam,
} = require('../support/credentials')

describe('Book Manager', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')
  })
  it('Create organisation and new book for testing book manager', () => {
    cy.login(admin)
    cy.visit('/admin/organization')
    cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)

    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation.name)
    cy.wait(10)
    cy.get('input[name="email"]').type(organisation.email)
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation.name)
    cy.visit('/')
    cy.contains('New')
    cy.get('button')
      .get('[data-test-id="create-from-dashboard"]')
      .click()
      .get('[data-test-id="newBook"]')
      .click()
    cy.contains('New Book')

    cy.get('input[name="title"]').type(book.title)

    cy.get('.select__control')
      // .type(organisation.name)
      .type('{enter}')
      .blur({ force: true })

    cy.get('.test-conversion-workflow')
      .type('{enter}')
      .blur({ force: true })

    cy.get('input[name="settings.chapterIndependently"]').should(
      'have.value',
      'true',
    )

    cy.get('[data-test-id="save-new-book"]').click({ force: true })
    cy.get('.react-confirm-alert-button-group button:first').click({
      force: true,
    })
    cy.wait(300)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
  })

  it('Book Metadata change', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.contains(book.title)
    cy.get('[name="metadata.book_id"]').type('book-test-id')
    const abstract =
      'cypress test abstract cypress test abstract cypress test abstract cypress test abstract '
    cy.get('[name="abstract"]').type(abstract)
    cy.get("[data-test-id='addAuthor']").click()
    cy.get('[name="metadata.author[0].surname"]')
      .clear()
      .type('author 1 surname')
    cy.get('[name="metadata.author[1].surname"]')
      .clear()
      .type('author 2 surname')
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.wait(500)
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.contains(abstract)
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    cy.get('[name="metadata.author[0].surname"]').should(
      'have.value',
      'author 1 surname',
    )
    cy.get('[name="metadata.author[1].surname"]').should(
      'have.value',
      'author 2 surname',
    )
    cy.get('[data-test-id="tab-container"]:last').click()
    cy.get("[data-test-id='addAuthor']").click()
    cy.get('[name="metadata.editor[0].surname"]')
      .clear()
      .type('editor 1 surname')
    cy.get('[name="metadata.editor[1].surname"]')
      .clear()
      .type('editor 2 surname')
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.wait(500)
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.get('[data-test-id="tab-container"]:last').click()
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    cy.get('[name="metadata.editor[0].surname"]').should(
      'have.value',
      'editor 1 surname',
    )
    cy.get('[name="metadata.editor[1].surname"]').should(
      'have.value',
      'editor 2 surname',
    )
  })
  it('User signs up at the organisation', () => {
    cy.visit('/signup')
    cy.get('input[name="givenName"]').type(testUserBookTeam.username)
    cy.get('input[name="surname"]').type(testUserBookTeam.username)
    cy.get('input[name="username"]').type(testUserBookTeam.username)
    cy.get('input[name="email"]').type(testUserBookTeam.email)
    cy.get('input[name="password"]').type(testUserBookTeam.password)
    cy.get('input[name="confirmpassword"]').type(testUserBookTeam.password)
    cy.get('.select__control')
      .type(organisation.name)
      .type('{downarrow}{enter}')
      .blur({ force: true })
    cy.get('button[type="submit"]').click({ force: true })
    cy.wait(3000)
    cy.contains('User has been created successfully!')
    cy.login(admin)

    cy.visit('/admin/organization')

    cy.get('.ReactVirtualized__Table__row')
      .contains(organisation.name)
      .click()
    cy.get('input[name="name"]').should('have.value', organisation.name)
    cy.get('[data-test-id="users-page"]').click()
    cy.get('[data-test-id="select-all"]').click()
    cy.get('[data-test-id="bulk-update-accept"]').click({ force: true })
    cy.get('li')
      .contains('Accept')
      .click({ force: true })
    cy.get('[data-test-id="confirmation-confirm"]').click({ force: true })
  })

  it('Book team assign edit and remove', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    // todo here logic of team
    cy.get('[data-test-id="bookTeams"]').click()
    cy.get('.select-username').type(testUserBookTeam.username)
    cy.get('#react-select-2-option-0').click({ force: true })
    cy.get('.select-user-role-top').type('Editor')
    cy.get('#react-select-3-option-1').click({ force: true })
    cy.wait(100)
    cy.get('[ data-test-id="add-member"]').click({ force: true })
    cy.get('[data-test-id="save-book-team"]').click({ force: true })
    cy.wait(500)
    cy.get('[data-test-id="bookTeams"]').click({ force: true })
    cy.wait(100)
    cy.contains(testUserBookTeam.username)
  })
  it('Bulk upload chapter docx files', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.get('[data-test-id="bookUpload"]').click({ force: true })
    const chapterFile = 'lesinurad.docx'
    cy.get('[type="file"]').attachFile(chapterFile, { force: true })
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    cy.get('[data-test-id="book-uplaod"]').click()
    cy.wait(2000)
    cy.contains('Lesinurad Therapy and CYP2C9 Genotype')
  })

  it('TOC preview', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
    cy.get('[data-test-id="save-book-component-metadata"]')
      .contains('Ready to publish')
      .click()
    cy.contains(book.title).click()
    cy.get('[data-test-id="book-toc"]').click()
    cy.contains('Table of contents')
    cy.get('[data-test-id="modalBody"]').contains('Lesinurad Therapy')
  })
  it('Bulk upload chapter docx files again and check for V2', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.get('[data-test-id="bookUpload"]').click({ force: true })
    const chapterFile = 'lesinurad.docx'
    cy.get('[type="file"]').attachFile(chapterFile, {
      force: true,
    })
    cy.get('[data-test-id="book-uplaod"]').click()
    cy.wait(1000)
    cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
    cy.contains('Files').click()
    cy.wait(30)
    cy.contains('V2')
  })
  it('Publish chapter and check that file version upload is disabled', () => {
    cy.login(admin)
    cy.get('[aria-colindex="4"]:first').click()
    cy.get('[data-test-id="body"] > :nth-child(1) :first :first').click()
    cy.get('[data-test-id="update-book-component-status"]:last').click()
    cy.wait(30)
    cy.get('[data-test-id="update-book-component-status"]:first').click()
    cy.get('[data-test-id="save-book-comp-publish"').click()
    cy.wait(50)
    cy.get('[data-test-id="body"] > :nth-child(1)').should(
      'contain',
      'Published',
    )
    cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
    cy.contains('Files').click()
    cy.get('.dropzone > button').should('be.disabled')
  })
  it('Publish chapter and bulk upload file again to create V2', () => {
    cy.login(admin)
    cy.get('[aria-colindex="4"]:first').click()
    const nameFile = 'lesinurad.docx'
    cy.get('[data-test-id="bookUpload"]').click({ force: true })
    cy.get('[type="file"]').attachFile(nameFile)
    cy.wait(500)
    cy.get('[data-test-id="book-uplaod"]').click()
    cy.wait(500)
    cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
    cy.contains('V2')
  })
  it('Drag and drop chapters', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    // todo here logic of drag and drop
    cy.get('[data-test-id="chapter-title"]')
      .trigger('mousedown', { button: 0 })
      .trigger('dragstart')
    cy.wait(500)
    cy.get('[data-test-id="frontMatter"]')
      .trigger('drop')
      .trigger('mouseup')
      .trigger('mouseleave')

    cy.get('[data-test-id="body"]').click()

    cy.get('[data-test-id="frontMatter"]').contains('Lesinurad Therapy')
  })

  it('Bulk upload two chapters ', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.get('[data-test-id="bookUpload"]').click({ force: true })
    const chapterFile = [
      'introduction.docx',
      'ack.docx',
      'piroxicam.docx',
      'venlafaxine.docx',
    ]
    cy.get('[type="file"]')
      .attachFile(chapterFile[1])
      .attachFile(chapterFile[0])
      .attachFile(chapterFile[2])
      .attachFile(chapterFile[3])
    cy.wait(100)
    cy.get('[data-test-id="book-uplaod"]').click()
    cy.wait(1000)
    cy.contains('Introduction')
  })

  it('TOC preview when settings change', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.contains('Venlafaxine Therapy and CYP2D6 Genotype').click()
    cy.get('[data-test-id="save-book-component-metadata"]')
      .contains('Ready to publish')
      .click()
    cy.contains(book.title).click()
    cy.get('[data-test-id="book-toc"]').click()
    cy.contains('Table of contents')
    cy.get('[data-test-id="modalBody"]').contains('Venlafaxine Therapy')
    cy.contains('Close').click()
    cy.wait(30)
    cy.get('[data-test-id="bookSettings"]').click()
    cy.get('[data-test-id="modalBody"]')
      .scrollTo(0, 500)
      .blur({ force: true })
    cy.get('.display_headings')
      .type('Chapter title and main section headings')
      .type('{downarrow}{enter}')
      .blur({ force: true })
    cy.get('[data-test-id="settings.toc.date_created"]').click()
    cy.get('[data-test-id="settings.toc.date_updated"]').click()
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.get('[data-test-id="book-toc"]').click()
    cy.contains('Created: July 27, 2015')
    cy.contains('Last Update: April 30, 2020')
    cy.get('.rstm-toggle-icon-symbol').click()
    cy.contains('Drug: Venlafaxine')
    cy.contains('The Cytochrome P450 Superfamily')
    cy.contains('Gene: CYP2D6')
    cy.contains(
      'Linking CYP2D6 Genetic Variation with the Risk of Side Effects and Treatment Response',
    )
    cy.contains('Genetic Testing')
    cy.contains('Therapeutic Recommendations based on Genotype')
    cy.contains('Nomenclature')
    cy.contains('Acknowledgments')
    cy.contains('Version History')
    cy.contains('References')
  })
  it('Book Settings change', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.get('[data-test-id="bookSettings"]').click()
    cy.contains(book.title)

    cy.get('[data-test-id="settings.publishPdfDownload"]').click()
    cy.get('[data-test-id="settings.eachChapter"]').click()
    cy.get('[data-test-id="settings.requireApprovalPreview"]').click()

    cy.get('.order_chapters_by')
      .type('Manual order')
      .type('{downarrow}{enter}')
      .blur({ force: true })

    cy.get('.display_headings')
      .type('Chapter title only')
      .type('{downarrow}{enter}')
      .blur({ force: true })
    cy.wait(500)
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.wait(500)
    cy.get('[data-test-id="bookSettings"]').click()
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    cy.get('.order_chapters_by').contains('Manual order')
    cy.get('.display_headings').contains('Chapter title only')
    cy.get('.order_chapters_by')
      .type('Chapter number')
      .type('{enter')
      .blur({ force: true })
    cy.get('.display_headings')
      .type('Chapter title and main section headings')
      .type('{downarrow}{enter}')
      .blur({ force: true })
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.contains(book.title)
  })
  it('Bulk upload filename requirements and remove selected file', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.get('[data-test-id="bookUpload"]').click({ force: true })
    const chapterFile = [
      'Type document.docx',
      'Type$doc.docx',
      'Type_of_Document_You_Wish_to_Create.docx',
      '1typedoc.docx',
    ]

    cy.get('[type="file"]').attachFile(chapterFile[0], { force: true })
    cy.contains('Filenames must not contain spaces')
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 1000)
    cy.get(':nth-child(4) > .sc-htoDjs > svg ').click()
    cy.get('[data-test-id="bookUpload"]').click({ force: true })
    cy.get('[type="file"]').attachFile(chapterFile[3], { force: true })
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    cy.contains('Filenames must not begin with a numeral')
    cy.get('[type="file"]').attachFile(chapterFile[2], { force: true })
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    cy.get('[type="file"]').attachFile(chapterFile[1], { force: true })
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 1500)
    cy.contains(
      'The filename is too long. Filenames are limited to 19 characters',
    )
    cy.contains(
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )
  })
  it('Upload new file from Files tab', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
    cy.contains('Files').click()
    cy.wait(30)
    const newFile = 'lesinurad.docx'
    cy.get('[type="file"]').attachFile(newFile, { force: true })
    cy.contains('Save').click()
    cy.wait(500)
    cy.get('[aria-rowindex="1"] > [aria-colindex="2"]').should('contain', 'V2')
  })
  it('Upload wrong file from the Files tab', () => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
    cy.contains('Files').click()
    cy.wait(30)
    const fileName = 'ack.docx'
    cy.get('[type="file"]').attachFile(fileName, { force: true })
    cy.contains('Filename does not match previous version')
  })
})
