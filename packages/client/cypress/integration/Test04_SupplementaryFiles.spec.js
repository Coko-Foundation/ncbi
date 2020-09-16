const {
  admin,
  book,
} = require('../support/credentials')

describe('Supplementary files', () => {
  beforeEach(() => {
    cy.login(admin)
    cy.contains(book.title)
    cy.get('[aria-colindex="4"]:first').click()
    cy.contains(book.title)
    cy.contains('Lesinurad Therapy and CYP2C9 Genotype').click()
    cy.contains('Files').click()
    cy.wait(30)
    cy.contains('Book Component').click()
    cy.contains('Supplementary').click()
    cy.wait(30)
  })
  it('Add supplementary files to book', () => {
    cy.contains('Upload files')
    const supplFiles = ['appg-et1.xlsx', 'citmed.tar.gz', 'app5-Table3.pdf']
    cy.get('[type="file"]')
      .attachFile(supplFiles[0], { force: true })
      .attachFile(supplFiles[2], { force: true })
    cy.wait(1500)
    cy.contains('app5-Table3.pdf')
    cy.contains('appg-et1.xlsx')
  })
  it('Delete supplementary files', () => {
    cy.get(
      '[aria-rowindex="3"] > [aria-colindex="4"] > .supplementaryFiles__Actions-sc-1ghx6ud-2 > .icytYJ > .sc-htoDjs > svg',
    ).click()
    cy.wait(50)
    cy.get('button')
      .get('[data-test-id="confirm"]')
      .click()
    cy.wait(100)
    // cy.contains('Replace')
    cy.get('.ReactVirtualized__Table__row').should(
      'not.contain',
      'app5-Table3.pdf',
    )
    cy.get(
      '[aria-rowindex="2"] > [aria-colindex="4"] > .supplementaryFiles__Actions-sc-1ghx6ud-2 > .icytYJ > .sc-htoDjs > svg',
    ).click()
    cy.wait(30)
    cy.get('button')
      .get('[data-test-id="confirm"]')
      .click()
    cy.wait(100)
  })
  it('Rename filename', () => {
    cy.contains('Rename').click()
    cy.get('input[value="appg-et1.xlsx"]')
      .clear()
      .type(`New name edited`)
    cy.contains('Save').click()
    cy.wait(30)
    cy.contains('New name edited')
  })
  // it('Upload new version of supplementary file', () => {
  //   const newFile = 'appg-et1.xlsx'
  //   cy.contains('Replace')
  //   cy.get('[type="file-input"]')
  //     .attachFile(newFile)
  //     .trigger('change', { force: true })
  //
  //   cy.wait(2500)
  //   cy.get('.ReactVirtualized__Table__row').should('contain', 'V2')
  // })
  it('Supp files buttons should be disabled after chapter is published', () => {
    cy.get('[data-test-id="tab-container"]:first').click()
    cy.get('[data-test-id="save-book-component-metadata"]')
      .contains('Ready to publish')
      .click()
    cy.contains('Publish').click()
    cy.wait(20)
    cy.get('[data-test-id="save-book-comp-publish"]').click()
    cy.contains('Files').click()
    cy.wait(30)
    cy.contains('Book Component').click()
    cy.contains('Supplementary').click()
    cy.get('button').should('be.disabled')
  })
})
