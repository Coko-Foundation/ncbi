const {
  admin,
  book,
  organisation,
  organisation2,
} = require('../support/credentials')

describe('Create Book workflow', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')
  })

  it('Creates new organisation for testing book create', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation.name)
    cy.get('input[name="abbreviation"]').type(organisation.abbreviation)
    cy.get('[data-test-id="settings.type.publisher"]').click({ force: true })
    cy.get('[data-test-id="settings.word"]').click({ force: true })

    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation.name)
  })

  it('Opens book modal and validates it and create first book', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains('Cypress Test Organisation').click()

    cy.get('button').get('[data-test-id="newBook"]').click()
    cy.contains('New Book')
    cy.contains('Next').click()
    cy.contains('Title is required')
    cy.contains('Format publication date is required')
    cy.contains('Publication date is required')
    cy.contains('Publication name is required')
    cy.contains('Format Chapter date is required')
    cy.contains('Publication location is required')
    cy.get('input[name="title"]').type(book.title)
    cy.get('input[name="metadata.pub_name"]').type('tester')
    cy.get('input[name="metadata.pub_loc"]').type('everywhere')
    cy.get('#react-select-3-input').click({ force: true })
    cy.get('#react-select-3-option-0').click()
    cy.get('input[placeholder="YYYY"]').type('2020')
    cy.get('#react-select-4-input').click({ force: true })
    cy.get('#react-select-4-option-1').click()
    cy.contains('Next').click()
    cy.get('[data-test-id="save-new-book"]').click({ force: true })
    cy.contains('Citation style is required')
    cy.get('#react-select-5-input').click({ force: true })
    cy.get('#react-select-5-option-0').click()
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    // cy.get('[data-test-id="settings.group_chapters_in_parts"]').click()  //I need to find a way to click the toggles properly. Created a book without parts
    cy.get('[data-test-id="save-new-book"]').click({ force: true })

    cy.get('.react-confirm-alert-button-group1 button:first').click({
      force: true,
    })
  })

  it('Login and view book', () => {
    cy.login(admin)
    cy.contains(book.title).click()
    cy.get('[data-test-id="bookUpload"]').click({ force: true })
    const chapterFile = 'lesinurad.docx'
    cy.get('[type="file"]').attachFile(chapterFile, { force: true })
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    cy.get('[data-test-id="book-uplaod"]').click()
    cy.contains('New Upload')
  })

  it('Bulk upload filename requirements for word WF and remove selected file', () => {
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
      'The filename is too long. Filenames are limited to 20 characters',
    )

    cy.contains(
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )
  })

  it('Creates new organisation for all types of submissions', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.get('button[data-test-id="create-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').type(organisation2.name)
    cy.get('input[name="abbreviation"]').type(organisation2.abbreviation)
    cy.get('[data-test-id="settings.type.publisher"]').click({ force: true })

    cy.get('[data-test-id="settings.collections.funded"]').click({
      force: true,
    })

    cy.get('[data-test-id="settings.collections.bookSeries"]').click({
      force: true,
    })

    cy.get('[data-test-id="settings.word"]').click({ force: true })
    cy.get('[data-test-id="settings.pdf"]').click({ force: true })
    cy.get('[data-test-id="settings.xml"]').click({ force: true })
    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains(organisation2.name)
  })

  // to do: it needs to check if book displays with correct icon in dashboard for each of book types
  it('Create an xml wholebook', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains(organisation2.name).click()
    cy.get('button').get('[data-test-id="newBook"]').click()
    cy.contains('New Book')
    cy.get('input[name="title"]').type('XML wholebook test')
    cy.get('input[name="metadata.pub_name"]').type('tester')
    cy.get('input[name="metadata.pub_loc"]').type('everywhere')
    cy.get('#react-select-3-input').click({ force: true })
    cy.get('#react-select-3-option-0').click()
    cy.get('input[placeholder="YYYY"]').type('2020')
    cy.get('#react-select-4-input').click({ force: true })
    cy.get('#react-select-4-option-1').click()
    cy.contains('Next').click()
    cy.get('[data-test-id="save-new-book"]').click({ force: true })

    cy.get('.react-confirm-alert-button-group1 button:first').click({
      force: true,
    })
  })

  it('Create an xml chapters submission type', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains(organisation2.name).click()
    cy.get('button').get('[data-test-id="newBook"]').click()
    cy.contains('New Book')
    cy.get('input[name="chapterIndependently"]:last').click({ force: true })
    cy.get('input[name="title"]').type('XML chapters test')
    cy.get('input[name="metadata.pub_name"]').type('tester')
    cy.get('input[name="metadata.pub_loc"]').type('everywhere')
    cy.get('#react-select-3-input').click({ force: true })
    cy.get('#react-select-3-option-0').click()
    cy.get('input[placeholder="YYYY"]').type('2020')
    cy.get('#react-select-4-input').click({ force: true })
    cy.get('#react-select-4-option-1').click()
    cy.contains('Next').click()
    cy.get('[data-test-id="save-new-book"]').click({ force: true })

    cy.get('.react-confirm-alert-button-group1 button:first').click({
      force: true,
    })

    // cy.contains('Books and collections')
    // cy.contains('XML chapters test')
  })

  it('Create an pdf wholebook', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains(organisation2.name).click()
    cy.get('button').get('[data-test-id="newBook"]').click()
    cy.contains('New Book')
    cy.get('#react-select-2-input').click({ force: true })
    cy.get('#react-select-2-option-1').click()
    cy.get('input[name="title"]').type('PDF wholebook test')
    cy.get('input[name="metadata.pub_name"]').type('tester')
    cy.get('input[name="metadata.pub_loc"]').type('everywhere')
    cy.get('#react-select-3-input').click({ force: true })
    cy.get('#react-select-3-option-0').click()
    cy.get('input[placeholder="YYYY"]').type('2020')
    cy.get('#react-select-4-input').click({ force: true })
    cy.get('#react-select-4-option-1').click()
    cy.contains('Next').click()
    cy.get('[data-test-id="save-new-book"]').click({ force: true })

    cy.get('.react-confirm-alert-button-group1 button:first').click({
      force: true,
    })

    // cy.contains('Books and collections')
    // cy.contains('PDF wholebook test')
  })

  it('Create an pdf chapters submission type', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains(organisation2.name).click()
    cy.get('button').get('[data-test-id="newBook"]').click()
    cy.contains('New Book')
    cy.get('#react-select-2-input').click({ force: true })
    cy.get('#react-select-2-option-1').click()
    cy.get('input[name="chapterIndependently"]:last').click({ force: true })
    cy.get('input[name="title"]').type('PDF chapters test')
    cy.get('input[name="metadata.pub_name"]').type('tester')
    cy.get('input[name="metadata.pub_loc"]').type('everywhere')
    cy.get('#react-select-3-input').click({ force: true })
    cy.get('#react-select-3-option-0').click()
    cy.get('input[placeholder="YYYY"]').type('2020')
    cy.get('#react-select-4-input').click({ force: true })
    cy.get('#react-select-4-option-1').click()
    cy.contains('Next').click()
    cy.get('[data-test-id="save-new-book"]').click({ force: true })

    cy.get('.react-confirm-alert-button-group1 button:first').click({
      force: true,
    })

    // cy.contains('Books and collections')
    // cy.contains('XML chapters test')
  })
  // to do: add books of diffeerent workflows, and test search & filter options

  it('Show filter option and filter based on source type', () => {
    cy.login(admin)

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(5)
    })

    cy.get('input[type="checkbox"]:first').click({ force: true })
    cy.get('#react-select-2-input').click({ force: true })
    cy.get('#react-select-2-option-0').click()

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(1)
    })

    cy.get('#react-select-2-input').click({ force: true })
    cy.get('#react-select-2-option-1').click()

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(2)
    })

    cy.get('#react-select-2-input').click({ force: true })
    cy.get('#react-select-2-option-2').click()

    cy.get('.ReactVirtualized__Table__row').should($p => {
      expect($p).to.have.length(2)
    })
  })
})
