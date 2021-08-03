/* eslint-disable cypress/no-unnecessary-waiting */
const {
  admin,
  book,
  organisation,
  user,
  generalUser,
  testUserBookTeam,
} = require('../support/credentials')

describe('Book Manager', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')
  })

  it('Create organisation and new Word book for testing book manager', () => {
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
    cy.contains(organisation.name).click()
    cy.get('button').get('[data-test-id="newBook"]').click()
    cy.contains('New Book')

    cy.get('input[name="title"]').type(book.title)
    cy.get('input[name="metadata.pub_name"]').type('tester')
    cy.get('input[name="metadata.pub_loc"]').type('everywhere')
    cy.get('#react-select-4-input').click({ force: true })
    cy.get('#react-select-4-option-0').click()
    cy.get('input[placeholder="YYYY"]').type('2020')
    cy.get('#react-select-5-input').click({ force: true })
    cy.get('#react-select-5-option-1').click()
    cy.contains('Next').click()
    cy.get('[data-test-id="save-new-book"]').click({ force: true })
    cy.contains('Citation style is required')
    cy.get('#react-select-6-input').click({ force: true })
    cy.get('#react-select-6-option-0').click()
    cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
    // cy.get('[data-test-id="settings.group_chapters_in_parts"]').click()  //I need to find a way to click the toggles properly. Created a book without parts
    cy.get('[data-test-id="save-new-book"]').click({ force: true })

    cy.get('.react-confirm-alert-button-group1 button:first').click({
      force: true,
    })
  })

  it('Create new users and request access to org', () => {
    cy.visit('/signup')
    cy.signup(user)
    cy.reload()
    cy.signup(generalUser)
    cy.reload()
    cy.signup(testUserBookTeam)
    cy.visit('/login')
    cy.login(generalUser)
    cy.get('[data-test-id="organizationaccess"]').click()

    cy.contains('Select organization name').type(
      'Cypress Test Organisation{downarrow}{enter}',
    )

    cy.get('[data-test-id="request-access"]').click()
    cy.contains('Request Submitted')
    cy.reload()
    cy.logout()
    cy.login(user)
    cy.contains('Organization access')
    cy.get('[data-test-id="organizationaccess"]').click()

    cy.contains('Select organization name').type(
      'Cypress Test Organisation{downarrow}{enter}',
    )

    cy.get('[data-test-id="request-access"]').click()
    cy.contains('Request Submitted')
    cy.reload()
    cy.logout()
    cy.login(testUserBookTeam)
    cy.contains('Organization access')
    cy.get('[data-test-id="organizationaccess"]').click()

    cy.contains('Select organization name').type(
      'Cypress Test Organisation{downarrow}{enter}',
    )

    cy.get('[data-test-id="request-access"]').click()
    cy.contains('Request Submitted')
  })

  it('Accept all users in bulk and assign roles', () => {
    cy.login(admin)
    cy.contains('Organizations').click()
    cy.contains('Cypress Test Organisation').click()
    cy.contains('Users').click()
    cy.contains(user.givenName)
    cy.get('[data-test-id="select-all"]').click()
    cy.get('[data-test-id="bulk-update-accept"]').click()
    cy.get('li').contains('Accept').click({ force: true })
    cy.get('[data-test-id="confirmation-confirm"]').click({ force: true })

    cy.get('[aria-colindex="7"]').should($el => {
      expect($el).to.have.length(3)
      expect($el.eq(0)).to.contain('Accepted')
      expect($el.eq(1)).to.contain('Accepted')
      expect($el.eq(2)).to.contain('Accepted')
    })

    cy.get('[aria-rowindex="1"] input[type="checkbox"]').check({ force: true })
    cy.get('[data-test-id="bulk-update-teams"]').click()
    cy.get('li').contains('Org Admin').click({ force: true })
    cy.get('[data-test-id="confirmation-confirm"]').click({ force: true })
    cy.reload()
    cy.get('[aria-rowindex="2"] input[type="checkbox"]').check({ force: true })
    cy.get('[data-test-id="bulk-update-teams"]').click()
    cy.get('li').contains('Editor').click({ force: true })
    cy.get('[data-test-id="confirmation-confirm"]').click({ force: true })
    cy.reload()
    cy.get('[aria-rowindex="3"] input[type="checkbox"]').check({ force: true })
    cy.get('[data-test-id="bulk-update-teams"]').click()
    cy.get('li').contains('Author').click({ force: true })
    cy.get('[data-test-id="confirmation-confirm"]').click({ force: true })

    cy.get('[aria-colindex="6"]').should($el => {
      expect($el).to.have.length(3)
      expect($el.eq(0)).to.contain('Admin')
      expect($el.eq(1)).to.contain('Editor')
      expect($el.eq(2)).to.contain('Author')
    })
  })

  it('Add users to the book team', () => {
    cy.login(admin)
    cy.contains(book.title).click()
    cy.get('[data-test-id="bookTeams"]').click()
    cy.get('#react-select-2-input').click({ force: true })
    // check it only should have one options

    cy.get('#react-select-2-option-0').should($el => {
      expect($el).to.have.length(1)
      expect($el.eq(0)).to.contain(testUserBookTeam.givenName)
    })
  })

  // it('Book Metadata change', () => {
  //   cy.login(admin)
  //   cy.contains(book.title).click()
  //   cy.get('[data-test-id="bookMetadata"]').click()
  //   cy.contains(book.title)
  //   // cy.get('[name="bookId"]').type('book-test-id')
  //   cy.get('[name="abstractTitle"]').type('Abstract title')
  //   const abstract =
  //     'cypress test abstract cypress test abstract cypress test abstract cypress test abstract '

  //   cy.get('[data-test-id="save-book-metadata"]').click()
  //   cy.contains('Success')
  //   cy.get('[data-test-id="bookMetadata"]').click()
  //   cy.get('[data-test-id="tab-container"]:last').click()
  //   cy.get('[name="abstractTitle"]').should('have.value', 'Abstract title')
  //   // cy.get('[name="abstract"]').should('have.value', abstract)
  //   // cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)

  //   // cy.get('[name="metadata.editor[0].surname"]').should(
  //   //   'have.value',
  //   //   'editor 1 surname',
  //   // )

  //   // cy.get('[name="metadata.editor[1].surname"]').should(
  //   //   'have.value',
  //   //   'editor 2 surname',
  //   // )
  // })

  //   it('Bulk upload chapter docx files', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)
  //     cy.get('[data-test-id="bookUpload"]').click({ force: true })
  //     const chapterFile = 'lesinurad.docx'
  //     cy.get('[type="file"]').attachFile(chapterFile, { force: true })
  //     cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
  //     cy.get('[data-test-id="book-uplaod"]').click()
  //     cy.contains('Lesinurad Therapy and CYP2C9 Genotype')
  //   })

  //   it('TOC preview', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)
  //     cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()

  //     cy.get('[data-test-id="save-book-component-metadata"]')
  //       .contains('Ready to publish')
  //       .click()

  //     cy.contains(book.title).click()
  //     cy.get('[data-test-id="book-toc"]').click()
  //     cy.contains('Table of contents')
  //     cy.get('[data-test-id="modalBody"]').contains('Lesinurad Therapy')
  //   })

  //   it('Bulk upload chapter docx files again and check for V2', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)
  //     cy.get('[data-test-id="bookUpload"]').click({ force: true })
  //     const chapterFile = 'lesinurad.docx'

  //     cy.get('[type="file"]').attachFile(chapterFile, {
  //       force: true,
  //     })

  //     cy.get('[data-test-id="book-uplaod"]').click()
  //     cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
  //     cy.contains('Files').click()
  //     cy.contains('V2')
  //   })

  //   it('Publish chapter and check that file version upload is disabled', () => {
  //     cy.login(admin)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.get('[data-test-id="body"] > :nth-child(1) :first :first').click()
  //     cy.get('[data-test-id="update-book-component-status"]:last').click()
  //     cy.get('[data-test-id="update-book-component-status"]:first').click()
  //     cy.get('[data-test-id="save-book-comp-publish"').click()

  //     cy.get('[data-test-id="body"] > :nth-child(1)').should(
  //       'contain',
  //       'Published',
  //     )

  //     cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
  //     cy.contains('Files').click()
  //     cy.get('.dropzone > button').should('be.disabled')
  //   })

  //   it('Publish chapter and bulk upload file again to create V2', () => {
  //     cy.login(admin)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     const nameFile = 'lesinurad.docx'
  //     cy.get('[data-test-id="bookUpload"]').click({ force: true })
  //     cy.get('[type="file"]').attachFile(nameFile)
  //     cy.get('[data-test-id="book-uplaod"]').click()
  //     cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
  //     cy.contains('V2')
  //   })

  //   it('Drag and drop chapters', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)

  //     // todo here logic of drag and drop
  //     cy.get('[data-test-id="chapter-title"]')
  //       .trigger('mousedown', { button: 0 })
  //       .trigger('dragstart')

  //     cy.get('[data-test-id="frontMatter"]')
  //       .trigger('drop')
  //       .trigger('mouseup')
  //       .trigger('mouseleave')

  //     cy.get('[data-test-id="body"]').click()

  //     cy.get('[data-test-id="frontMatter"]').contains('Lesinurad Therapy')
  //   })

  //   it('Bulk upload two chapters ', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)
  //     cy.get('[data-test-id="bookUpload"]').click({ force: true })

  //     const chapterFile = [
  //       'introduction.docx',
  //       'ack.docx',
  //       'piroxicam.docx',
  //       'venlafaxine.docx',
  //     ]

  //     cy.get('[type="file"]')
  //       .attachFile(chapterFile[1])
  //       .attachFile(chapterFile[0])
  //       .attachFile(chapterFile[2])
  //       .attachFile(chapterFile[3])

  //     cy.get('[data-test-id="book-uplaod"]').click()
  //     cy.contains('Introduction')
  //   })

  //   it('TOC preview when settings change', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)
  //     cy.contains('Venlafaxine Therapy and CYP2D6 Genotype').click()

  //     cy.get('[data-test-id="save-book-component-metadata"]')
  //       .contains('Ready to publish')
  //       .click()

  //     cy.contains(book.title).click()
  //     cy.get('[data-test-id="book-toc"]').click()
  //     cy.contains('Table of contents')
  //     cy.get('[data-test-id="modalBody"]').contains('Venlafaxine Therapy')
  //     cy.contains('Close').click()
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.get('[data-test-id="modalBody"]').scrollTo(0, 500).blur({ force: true })

  //     cy.get('.tocMaxDepth')
  //       .type('Chapter title and main section headings')
  //       .type('{downarrow}{enter}')
  //       .blur({ force: true })

  //     cy.get('[data-test-id="settings.toc.documentHistory"]').click()
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.get('[data-test-id="book-toc"]').click()
  //     cy.contains('Created: July 27, 2015')
  //     cy.contains('Last Update: April 30, 2020')
  //     cy.get('.rstm-toggle-icon-symbol').click()
  //     cy.contains('Drug: Venlafaxine')
  //     cy.contains('The Cytochrome P450 Superfamily')
  //     cy.contains('Gene: CYP2D6')

  //     cy.contains(
  //       'Linking CYP2D6 Genetic Variation with the Risk of Side Effects and Treatment Response',
  //     )

  //     cy.contains('Genetic Testing')
  //     cy.contains('Therapeutic Recommendations based on Genotype')
  //     cy.contains('Nomenclature')
  //     cy.contains('Acknowledgments')
  //     cy.contains('Version History')
  //     cy.contains('References')
  //   })

  //   it('Book Settings change', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.contains(book.title)

  //     cy.get('[data-test-id="settings.publishPdfDownload"]').click()
  //     cy.get('[data-test-id="settings.eachChapter"]').click()
  //     cy.get('[data-test-id="settings.requireApprovalPreview"]').click()

  //     cy.get('.order_chapters_by')
  //       .type('Manual order')
  //       .type('{downarrow}{enter}')
  //       .blur({ force: true })

  //     cy.get('.tocMaxDepth')
  //       .type('Chapter title only')
  //       .type('{downarrow}{enter}')
  //       .blur({ force: true })

  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
  //     cy.get('.order_chapters_by').contains('Manual order')
  //     cy.get('.tocMaxDepth').contains('Chapter title only')

  //     cy.get('.order_chapters_by')
  //       .type('Chapter number')
  //       .type('{enter')
  //       .blur({ force: true })

  //     cy.get('.tocMaxDepth')
  //       .type('Chapter title and main section headings')
  //       .type('{downarrow}{enter}')
  //       .blur({ force: true })

  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.contains(book.title)
  //   })

  //   it('Bulk upload filename requirements and remove selected file', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)
  //     cy.get('[data-test-id="bookUpload"]').click({ force: true })

  //     const chapterFile = [
  //       'Type document.docx',
  //       'Type$doc.docx',
  //       'Type_of_Document_You_Wish_to_Create.docx',
  //       '1typedoc.docx',
  //     ]

  //     cy.get('[type="file"]').attachFile(chapterFile[0], { force: true })
  //     cy.contains('Filenames must not contain spaces')
  //     cy.get('[data-test-id="modalBody"]').scrollTo(0, 1000)
  //     cy.get(':nth-child(4) > .sc-htoDjs > svg ').click()
  //     cy.get('[data-test-id="bookUpload"]').click({ force: true })
  //     cy.get('[type="file"]').attachFile(chapterFile[3], { force: true })
  //     cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
  //     cy.contains('Filenames must not begin with a numeral')
  //     cy.get('[type="file"]').attachFile(chapterFile[2], { force: true })
  //     cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
  //     cy.get('[type="file"]').attachFile(chapterFile[1], { force: true })
  //     cy.get('[data-test-id="modalBody"]').scrollTo(0, 1500)

  //     cy.contains(
  //       'The filename is too long. Filenames are limited to 20 characters',
  //     )

  //     cy.contains(
  //       'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
  //     )
  //   })

  //   it('Upload new file from Files tab', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains(book.title)
  //     cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
  //     cy.contains('Files').click()
  //     const newFile = 'lesinurad.docx'
  //     cy.get('[type="file"]').attachFile(newFile, { force: true })
  //     cy.contains('Save').click()
  //     cy.get('[aria-rowindex="1"] > [aria-colindex="4"]').should('contain', 'V2')
  //   })

  //   it('Upload wrong file from the Files tab', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
  //     cy.contains('Files').click()
  //     const fileName = 'ack.docx'
  //     cy.get('[type="file"]').attachFile(fileName, { force: true })
  //     cy.contains('Filename does not match previous version')
  //   })

  //   it('Check metadata date of publication format dd/mm/yyyy', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.get('[data-test-id="bookMetadata"]').click()
  //     cy.get('#\\34 6').type('02')
  //     cy.get('#\\34 7').type('11')
  //     cy.get('#\\34 8').type('2008')
  //     cy.get('[data-test-id="save-book-metadata"]').click({ force: true })
  //     cy.reload()
  //     cy.get('[data-test-id="bookMetadata"]').click()
  //     cy.wait(100)
  //     cy.get('#\\34').should('have.value', '02')
  //     cy.get('#\\35').should('have.value', '11')
  //     cy.get('#\\36').should('have.value', '2008')
  //     cy.get('.kmZMcs > svg').click()
  //     cy.get('#\\34').should('be.empty')
  //     cy.get('#\\35').should('be.empty')
  //     cy.get('#\\36').should('be.empty')
  //     cy.get('.fFFUOm > svg').click()
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //   })

  //   it('Change metadata date of publication formats', () => {
  //     cy.login(admin)
  //     cy.contains(book.title)
  //     cy.get('[aria-colindex="4"]:first').click()
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.get(':nth-child(12) .react-select__control').click({ force: true })
  //     cy.get('#react-select-3-option-2').click({ force: true })
  //     cy.get('[data-test-id="save-book-metadata"]').click({ force: true })
  //     cy.wait(100)
  //     cy.get('[data-test-id="bookMetadata"]').click()
  //     cy.get('#\\34 6').type('09')
  //     cy.get('#\\34 7').type('2020')
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.reload()
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.get(':nth-child(12) .react-select__control').click({ force: true })
  //     cy.get('#react-select-3-option-0').click({ force: true })
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.wait(100)
  //     cy.get('[data-test-id="bookMetadata"]').click()
  //     cy.get('#\\34').type('2020')
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.reload()
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.get(':nth-child(12) .react-select__control').click({ force: true })
  //     cy.get('#react-select-3-option-1').click({ force: true })
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.wait(100)
  //     cy.get('[data-test-id="bookMetadata"]').click()
  //     cy.get('#\\34').type('2018')
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.reload()
  //     cy.get('[data-test-id="bookMetadata"]').click()
  //     cy.get('#\\34').should('have.value', '2018')
  //     cy.get('#\\35').should('be.empty')
  //     cy.get('#\\35').type('2020')
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.reload()
  //     cy.get('[data-test-id="bookMetadata"]').click()
  //     cy.wait(100)
  //     cy.get('#\\34').should('have.value', '2018')
  //     cy.get('#\\35').should('have.value', '2020')
  //   })

  //   it('Check for date created and updated for book components in format dd/mm/yyyy', () => {
  //     cy.login(admin)
  //     cy.contains(book.title).click()
  //     cy.contains('Venlafaxine Therapy').click()
  //     cy.get('[data-test-id="tab-container"] :nth(3)').click()
  //     cy.wait(100)
  //     cy.get('#\\36 6').should('have.value', '27')
  //     cy.get('#\\36 7').should('have.value', '07')
  //     cy.get('#\\36 8').should('have.value', '2015')
  //     cy.get('#\\36 9').should('have.value', '30')
  //     cy.get('#\\37 0').should('have.value', '04')
  //     cy.get('#\\37 1').should('have.value', '2020')
  //     cy.get(':nth-child(5) > svg :last').click()
  //     cy.get('[data-test-id="save-book-component-metadata"]').click()
  //     cy.contains(book.title).click()
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.get('[data-test-id="settings.toc.documentHistory"]').click()

  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.get('[data-test-id="book-toc"]').click()
  //     cy.contains('Created: July 27, 2015')
  //     cy.should('not.contain', 'Last Update')
  //     cy.get('[data-test-id="cancel-book-toc"]:first').click()
  //     cy.reload()
  //     cy.contains('Venlafaxine Therapy').click()
  //     cy.get('[data-test-id="tab-container"] :nth(3)').click()
  //     cy.wait(100)
  //     cy.get('#\\32 7').should('be.empty')
  //     cy.get('#\\32 8').should('be.empty')
  //     cy.get('#\\32 9').should('be.empty')
  //   })

  //   it('Change date format to mm/yyyy', () => {
  //     cy.login(admin)
  //     cy.contains(book.title).click()
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.get(':nth-child(13) .react-select__control').click({ force: true })
  //     cy.get('#react-select-4-option-0').click({ force: true })
  //     cy.get('[data-test-id="settings.toc.documentHistory"]').click()
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.reload()
  //     cy.contains('Venlafaxine Therapy').click()
  //     cy.get('[data-test-id="tab-container"] :nth(3)').click()
  //     cy.wait(100)
  //     cy.get('#\\32 2').should('have.value', '07')
  //     cy.get('#\\32 3').should('have.value', '2015')
  //     cy.get('#\\32 4').should('be.empty')
  //     cy.get('#\\32 5').should('be.empty')
  //     cy.get('#\\32 4').type('02')
  //     cy.get('#\\32 5').type('2020')
  //     cy.get('[data-test-id="save-book-component-metadata"]').click()
  //     cy.contains(book.title).click()
  //     cy.get('[data-test-id="book-toc"]').click()
  //     cy.wait(100)
  //   })

  //   it('Display author in TOC', () => {
  //     cy.login(admin)
  //     cy.contains(book.title).click()
  //     cy.get('[data-test-id="bookSettings"]').click()
  //     cy.get('[data-test-id="settings.toc.author"]').click({ force: true })
  //     cy.get('[data-test-id="save-book-metadata"]').click()
  //     cy.reload()
  //     cy.get('[data-test-id="book-toc"]').click()
  //     cy.get('[data-test-id="modalBody"] :nth-child(4)').contains('Laura Dean')
  //   })
})
