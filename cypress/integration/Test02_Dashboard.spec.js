const { admin, book, organisation } = require('../support/credentials')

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
    cy.get('input[name="abbreviation"]').type('testorg1')
    cy.get('input[name="email"]').type(organisation.email)

    cy.get(
      ':nth-child(2) > .Toggle__Wrapper-sc-1hc4adp-0 > .Toggle__ToggleUI-sc-1hc4adp-1 > .Toggle__ToggleButton-sc-1hc4adp-2 > .sc-htoDjs > svg',
    ).click()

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

  // to do: add books of diffeerent workflows, and test search & filter options
})
