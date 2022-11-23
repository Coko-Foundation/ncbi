import { admin } from '../support/credentials'

describe('PDF2XML vendor permissions', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')

    cy.exec('node ./scripts/seeds/index.js')

    cy.exec(
      'node ./scripts/seedUser.js create pdfVendor@gmail.com pdf2xmlVendor',
    )

    cy.exec('node ./scripts/createOrg.js newOrg56 wholeBook76 pdf wholebook')

    cy.exec(
      `node ./scripts/createOrg.js newOrg56 chapterProcessed76 pdf chapterProcessed`,
    )
  })

  it('Files tab', () => {
    cy.login({ ...admin, navigateTo: '/' })

    // cy.contains('newOrg56').click()
    cy.contains('wholeBook76').click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Files').click()

    cy.get('[data-test-id="upload-source-input"]').attachFile(
      '/pdfwf/wholebook/rethinking.pdf',
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForUpload')

    cy.get('[data-test-id="save-btn"]').click()
    cy.wait('@waitForUpload')
    cy.login({ username: 'pdfVendor', password: 'Password@123' })
    cy.contains('newOrg56').click()
    cy.contains('wholeBook76').click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Files').click()

    cy.get('[data-test-id="submit-btn"]').should('not.exist')
    cy.get('[data-test-id="upload-source-input"]').should('not.exist')

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      '/pdfwf/wholebook/rethinking.xml',
    )

    cy.get('[data-test-id="save-btn"]').click()
    cy.wait('@waitForUpload')

    cy.reload()
    cy.get('[data-test-id="upload-displayPDFs-input"]').should('exist')
    cy.get('[data-test-id="upload-supplementary-input"]').should('exist')
    cy.get('[data-test-id="upload-images-input"]').should('exist')
    cy.get('[data-test-id="upload-support-input"]').should('not.exist')

    cy.get('[data-test-id="reload-preview-book-components"]').should(
      'not.be.disabled',
    )

    // cy.get
  })

  it('Error and preview tab', () => {
    cy.login({ username: 'pdfVendor', password: 'Password@123' })

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    cy.contains('Rethinking Moral Status').click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Errors').click()
    cy.get('[data-test-id="show-feedback"]').click()
    cy.get('.mentions__input').type('hi @Editors{enter}')
    cy.get('[data-test-id="send-feedback"]').click()

    cy.contains(
      'div[data-test-id="feedback-container"] div[data-test-id="message-content"]',
      'hi @Editors',
    )

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Preview').click()
    cy.get('[data-test-id="show-feedback"]').click()
    cy.get('.mentions__input').type('hi @Authors{enter}')
    cy.get('[data-test-id="send-feedback"]').click()

    cy.contains(
      'div[data-test-id="feedback-container"] div[data-test-id="message-content"]',
      'hi @Authors',
    )
  })

  it('Metadata of the book', () => {
    cy.login({ username: 'pdfVendor', password: 'Password@123' })
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    cy.contains('chapterProcessed76').click()
    cy.get('[data-test-id="bookMetadata"]').click()

    // Inputs
    cy.log('INPUTS :')

    cy.get('input[class="sc-cvbbAY fPVFON"]').each(inp => {
      cy.get(inp)
        .invoke('attr', 'placeholder')
        .then(val => {
          if (val !== 'Search') {
            cy.get(inp).should('be.disabled')
          }
        })
    })

    // Text areas
    cy.log('INPUTS :')

    cy.get('.FormikElements__EditorWrapper-sc-7png5m-3').each(inp => {
      cy.get(inp).should('have.attr', 'disabled')
    })

    // buttons

    cy.log('BUTTONS :')

    cy.get('[class="sc-kGXeez Button__StyledButton-sc-537fkf-1 eqUKom"]').each(
      btn => {
        cy.get(btn).should('be.disabled')
      },
    )

    cy.get('[data-test-id="save-book-metadata"]').should('not.exist')
    cy.get('[data-test-id="cancel-book-metadata"]').click()
  })

  it('Settings', () => {
    // cy.login({ username: 'pdfVendor', password: 'Password@123' })
    // cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    // cy.contains('chapterProcessedBook982').click()
    cy.get('[data-test-id="bookSettings"]').click()

    // Dropdowns
    cy.log('DROPDOWNS')

    cy.get('[class="Select__SelectWrapper-figd2c-1 ejTXlC"]').each(inp => {
      cy.get(inp).should('have.attr', 'disabled')
    })

    // Toggles

    cy.get('[class="Toggle__ToggleWrapper-sc-1hc4adp-1 jwEQpY"]').each(
      toggle => {
        cy.get(toggle).should('have.attr', 'disabled')
      },
    )

    cy.get('[data-test-id="save-book-settings"]').should('not.exist')
  })
})
