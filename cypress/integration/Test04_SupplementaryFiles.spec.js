/* eslint-disable jest/no-commented-out-tests */
// const { admin, book, organisation } = require('../support/credentials')

// describe('Book creation', () => {
//   before(() => {
//     cy.exec('node ./scripts/truncateDB.js')
//     cy.exec('node ./scripts/seeds/index.js')
//   })

//   it('Create organisation and new book for testing book manager', () => {
//     cy.login(admin)
//     cy.visit('/admin/organization')
//     cy.url().should('eq', `${Cypress.config().baseUrl}/admin/organization`)

//     cy.get('button[data-test-id="create-organisation"]').click()
//     cy.contains('New Organization')
//     cy.get('input[name="name"]').type(organisation.name)
//     cy.get('input[name="email"]').type(organisation.email)
//     cy.get('button[data-test-id="save-new-organisation"]').click()
//     cy.contains(organisation.name)
//     cy.visit('/')
//     cy.contains('New')

//     cy.get('button')
//       .get('[data-test-id="create-from-dashboard"]')
//       .click()
//       .get('[data-test-id="newBook"]')
//       .click()

//     cy.contains('New Book')

//     cy.get('input[name="title"]').type(book.title)

//     cy.get('.select__control')
//       // .type(organisation.name)
//       .type('{enter}')
//       .blur({ force: true })

//     cy.get('.test-conversion-workflow').type('{enter}').blur({ force: true })

//     cy.get('input[name="settings.chapterIndependently"]').should(
//       'have.value',
//       'true',
//     )

//     cy.get('[data-test-id="save-new-book"]').click({ force: true })

//     cy.get('.react-confirm-alert-button-group button:first').click({
//       force: true,
//     })

//     cy.contains(book.title)
//     cy.get('[aria-colindex="4"]:first').click()
//     cy.contains(book.title)
//     cy.contains(book.title)
//     cy.get('[data-test-id="bookUpload"]').click({ force: true })
//     const chapterFile = 'lesinurad.docx'
//     cy.get('[type="file"]').attachFile(chapterFile, { force: true })
//     cy.get('[data-test-id="modalBody"]').scrollTo(0, 500)
//     cy.get('[data-test-id="book-uplaod"]').click()
//   })
// })

// describe('Supplementary files', () => {
//   beforeEach(() => {
//     cy.login(admin)
//     cy.contains(book.title)
//     cy.get('[aria-colindex="4"]:first').click()
//     cy.contains(book.title)
//     cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
//     cy.contains('Files').click()
//     cy.contains('Book Component').click()
//     cy.contains('Supplementary').click()
//   })

//   it('Add supplementary files to book', () => {
//     cy.contains('Upload files')
//     const supplFiles = ['appg-et1.xlsx', 'citmed.tar.gz', 'app5-Table3.pdf']

//     cy.get('[type="file"]')
//       .attachFile(supplFiles[0], { force: true })
//       .attachFile(supplFiles[2], { force: true })

//     cy.contains('app5-Table3.pdf')
//     cy.contains('appg-et1.xlsx')
//   })

//   it('Delete supplementary files', () => {
//     cy.get(
//       '[aria-rowindex="3"] > [aria-colindex="4"] [type="button"]:last',
//     ).click()

//     cy.get('button').get('[data-test-id="confirm"]').click()

//     // cy.contains('Replace')
//     cy.get('.ReactVirtualized__Table__row').should(
//       'not.contain',
//       'app5-Table3.pdf',
//     )

//     cy.get(
//       '[aria-rowindex="2"] > [aria-colindex="4"] [type="button"]:last',
//     ).click()

//     cy.get('button').get('[data-test-id="confirm"]').click()
//   })

//   it('Rename filename', () => {
//     cy.contains('Rename').click()
//     cy.get('input[value="appg-et1.xlsx"]').clear().type(`New name edited`)
//     cy.contains('Save').click()
//     cy.contains('New name edited')
//   })

//   it('Upload new version of supplementary file', () => {
//     const fileName = 'appg-et1.xlsx'
//     cy.contains('Replace')
//     cy.get('[type="file"]:last').attachFile(fileName, { force: true })

//     cy.get('.ReactVirtualized__Table__row').should('contain', 'V2')
//   })

//   it('Delete all versions of supplementary file', () => {
//     cy.get(
//       '[aria-rowindex="1"] > [aria-colindex="4"] [type="button"]:last',
//     ).click()

//     cy.get('.react-select__value-container').click()
//     cy.get('#react-select-2-option-1').click()
//     cy.get('button').get('[data-test-id="confirm"]').click()
//     cy.get('.ReactVirtualized__Table__row').should('be.empty')
//   })

//   it('Supp files buttons should be disabled after chapter is published', () => {
//     const fileName = 'appg-et1.xlsx'
//     cy.get('[type="file"]:first').attachFile(fileName, { force: true })
//     cy.get('[data-test-id="tab-container"]:first').click()

//     cy.get('[data-test-id="save-book-component-metadata"]')
//       .contains('Ready to publish')
//       .click()

//     cy.get('[data-test-id="save-book-component-metadata"]:first').click()
//     cy.get('[data-test-id="save-book-comp-publish"]').click()
//     cy.contains('Files').click()
//     cy.contains('Book Component').click()
//     cy.contains('Supplementary').click()
//     cy.get('button').should('be.disabled')
//   })

//   it('Upload suplementary files to V2', () => {
//     cy.contains('New Version').click({ force: true })
//     const chapterFile = 'lesinurad.docx'
//     cy.get('[type="file"]').attachFile(chapterFile, { force: true })
//     cy.contains('Save').click()
//     cy.contains('Book Component').click()
//     cy.contains('Supplementary').click()
//     const fileName = 'appg-et1.xlsx'
//     cy.get('[type="file"]:first').attachFile(fileName, { force: true })
//     cy.contains('appg-et1.xlsx')
//   })
// })
