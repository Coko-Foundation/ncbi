/* eslint-disable no-undef */
const {
  admin,
  book,
  organisation,
  testUserBookTeam,
} = require('../support/credentials')

describe('Book Manager', () => {
  // it('Create new book and go to book manager page  ', () => {
  //   cy.login(admin)
  //   cy.contains('New')
  //   cy.get('button')
  //     .get('[data-test-id="create-from-dashboard"]')
  //     .click()
  //     .get('[data-test-id="newBook"]')
  //     .click()
  //   cy.contains('New Book')
  //   cy.get('input[name="title"]').type(book.title)
  //   cy.get('.select__control')
  //     // .type(organisation.name)
  //     .type('{enter}')
  //     .blur({ force: true })

  //   cy.get('.test-conversion-workflow')
  //     .type('{enter}')
  //     .blur({ force: true })

  //   cy.get('input[name="settings.chapterIndependently"]').should(
  //     'have.value',
  //     'true',
  //   )

  //   cy.get('[data-test-id="save-new-book"]').click({ force: true })
  //   cy.get('.react-confirm-alert-button-group button:first').click({
  //     force: true,
  //   })
  //   cy.wait(300)
  //   cy.contains(book.title)
  //   cy.get('[aria-colindex="4"]:first').click()
  //   cy.contains(book.title)
  // })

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
})
