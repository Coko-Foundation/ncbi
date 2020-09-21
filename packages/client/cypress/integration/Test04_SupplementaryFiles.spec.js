/* eslint-disable no-undef */
const { admin, book } = require('../support/credentials')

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
  it('Upload new version of supplementary file', () => {
    const fileName = 'appg-et1.xlsx'
    cy.contains('Replace')
    cy.get('[type="file"]:last').attachFile(fileName, { force: true })

    cy.wait(2500)
    cy.get('.ReactVirtualized__Table__row').should('contain', 'V2')
  })
  it('Delete all versions of supplementary file', () => {
    cy.get(
      '[aria-rowindex="1"] > [aria-colindex="4"] > .supplementaryFiles__Actions-sc-1ghx6ud-2 > .icytYJ > .sc-htoDjs > svg',
    ).click()
    cy.get('.react-select__value-container').click()
    cy.get('#react-select-2-option-1').click()
    cy.get('button')
      .get('[data-test-id="confirm"]')
      .click()
    cy.wait(100)
    cy.wait(2500)
    cy.get('.ReactVirtualized__Table__row').should('be.empty')
  })
  it('Supp files buttons should be disabled after chapter is published', () => {
    const fileName = 'appg-et1.xlsx'
    cy.get('[type="file"]:first').attachFile(fileName, { force: true })
    cy.wait(30)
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
