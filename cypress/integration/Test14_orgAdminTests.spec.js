import {
  admin,
  chapterProcessedBook,
  collection,
  completeBook,
  editor1,
  orgAdmin,
  organisation,
} from '../support/credentials'

describe('ORG ADMIN role tests', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')

    cy.exec(`node ./scripts/seedUser.js create ${orgAdmin.email}`)

    cy.exec(`node ./scripts/seedUser.js create ${editor1.email}`)

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${completeBook.title} xml wholebook`,
    )

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${chapterProcessedBook.title} xml chapterProcessed`,
    )

    cy.login(admin)
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Organizations').click()
    cy.contains(organisation.name).click()

    cy.url().then(url => {
      const orgId = url.split('/')[4]

      cy.exec(
        `node ./scripts/seedUser.js addToTeams ${orgAdmin.username} ${orgId} orgAdmin`,
      )
    })

    cy.addCollection(
      collection.title,
      collection.publisher,
      collection.location,
      'Funded',
    )

    cy.get('[data-test-id="back-link"]').click()

    cy.contains('div', completeBook.title).click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Settings').click()

    cy.get('[data-test-id="collection-select"]').type(
      `${collection.title}{enter}`,
    )

    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )

    cy.get('[data-test-id="save-book-settings"]').click()
    cy.wait('@waitForReq')

    cy.visit('/')
    cy.logout()
  })

  beforeEach(() => {
    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )
  })

  it('Organisation actions', () => {
    cy.login({ ...orgAdmin, navigateTo: '/' })

    cy.get('[data-test-id="org-access-btn"]').should('exist')

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    cy.contains('div', completeBook.title)
    cy.contains('div', chapterProcessedBook.title)
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Settings').click()

    cy.get('input[type="text"]').each(inp => {
      cy.get(inp).should('be.disabled')
    })

    cy.get('.Toggle__ToggleUI-sc-1hc4adp-3').each(toggle => {
      cy.get(toggle).should('have.attr', 'disabled')
    })

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Users').click()
    cy.contains(`[title=${orgAdmin.username}]`, orgAdmin.username).click()
    cy.get('[name="givenName"]').should('be.disabled')
    cy.get('[name="surname"]').should('be.disabled')
    cy.get('[name="username"]').should('be.disabled')
    cy.get('[name="email"]').should('be.disabled')
    cy.get('[name="orgAdmin"]').should('not.be.disabled')
    cy.get('[name="editor"]').should('not.be.disabled')
    cy.contains('Organization membership')
    cy.get('[name="enabled"]').should('not.be.disabled')
  })

  it('Book manager page', () => {
    cy.login({ ...orgAdmin, navigateTo: '/' })

    cy.contains('div', chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.get('[name="publisherName"]').type('publisher name')
    cy.get('[name="publisherLocation"]').type('location')

    cy.get('[data-test-id="publication-date-type-select"]').type(
      'Print publication {enter}',
    )

    cy.get('[data-test-id="setdate-icon"]').click({ multiple: true })
    cy.get('[data-test-id="bookSourceType-select"]').type(`Book {enter}`)
    cy.checkGrantSection(true)
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.wait('@waitForReq')

    cy.contains(
      '[class="notification-container-top-right"]',
      'Metadata were updated successfully',
    )

    cy.get('[data-test-id="close-modal"]').click({ force: true })
    cy.get('[data-test-id="bookSettings"]').click({ force: true })
    cy.get('[data-test-id="save-book-settings"]').should('exist')
    cy.get('[data-test-id="cancel-book-metadata"]').click()

    cy.get('[data-test-id="bookTeams"]').should('exist').click({ force: true })
    cy.get('[data-test-id="user-select"]').should('exist')
    cy.get('[data-test-id="addMembers-btn"]').should('exist')
    cy.get('[data-test-id="save-book-team"]').should('exist')
    cy.get('[data-test-id="removeTeam-btn"]').should('exist')
    cy.get('[data-test-id="close-modal"]').click({ force: true })

    cy.get('[data-test-id="book-toc"]').should('exist')
    cy.get('[data-test-id="bookUpload"]').should('exist').click()

    cy.get('input[type="file"]').attachFile([
      '/pdfwf/chapterProcessed/eh0072_3dprinting.pdf',
    ])

    cy.get('[data-test-id="book-uplaod"]').click()
    cy.wait('@waitForReq')
  })

  it('Book component page', () => {
    cy.login({ ...orgAdmin, navigateTo: '/login' })

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collection').click()
    cy.contains('div', chapterProcessedBook.title).click()
    cy.wait('@waitForReq')
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(3000)
    cy.contains('span', 'eh0072_3dprinting.pdf').click()

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Preview').click()
    cy.get('[data-test-id="show-feedback"]').should('exist')

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Team').click()
    cy.get('[data-test-id="user-select"]').should('exist')
    cy.get('[data-test-id="addMembers-btn"]').should('exist')
    cy.get('[data-test-id="save-component-team"]').should('exist')

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Files').click()
    cy.get('[data-test-id="upload-source-input"]').should('exist')
    cy.get('[data-test-id="upload-converted-input"]').should('not.exist')

    cy.addDeleteSection({
      sectionName: 'Bookshelf Display PDFs',
      uploadField: '[data-test-id="upload-displayPDFs-input"]',
      uploadFilePath: ['img12.png'],
      saveBtn: '[data-test-id="save-btn"]',
      hasDeletePermission: true,
    })

    cy.addDeleteSection({
      sectionName: 'Supplementary',
      uploadField: '[data-test-id="upload-supplementary-input"]',
      uploadFilePath: ['img12.png'],
      saveBtn: '[data-test-id="save-btn"]',
      hasDeletePermission: false,
    })

    cy.addDeleteSection({
      sectionName: 'Images',
      uploadField: '[data-test-id="upload-images-input"]',
      uploadFilePath: ['img12.png'],
      saveBtn: '[data-test-id="save-btn"]',
      hasDeletePermission: false,
    })

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Errors').click()
    cy.get('[data-test-id="show-feedback"]').should('exist')

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Metadata').click()
    cy.checkGrantSection(true)
    cy.contains('[type="button"]', 'Save').should('exist')
  })

  it('Collection manager page', () => {
    cy.login(orgAdmin)
    // cy.contains('.Tab__Item-sc-7y90hm-0', 'Organizations').click()
    // cy.contains('div', organisation.name).click()

    // cy.get('[data-test-id="back-link"]').click()
    cy.contains(completeBook.title).click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Files').click()

    cy.get('[data-test-id="upload-source-input"]').attachFile([
      'pdfwf/wholebook/rethinking.pdf',
    ])

    cy.get('[data-test-id="save-btn"]').click()
    cy.wait('@waitForReq')
    cy.wait('@waitForReq')

    cy.get('.select__value-container', { timeout: 80000 }).type(
      'main_xml{enter}',
    )

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Settings').click()

    // cy.get('[data-test-id="collection-select"]').type(
    //   `${collection.title}{enter}`,
    // )

    cy.get('[data-test-id="save-book-settings"]').click()

    cy.wait('@waitForReq')

    cy.get('[data-test-id="back-link"]').click()
    cy.wait('@waitForReq')
    cy.contains(collection.title).click()
    cy.get('[data-test-id="collectionMetadata"]').click()
    cy.checkGrantSection(true)

    cy.get('[data-test-id="cancel-collection-metadata"]').click()

    cy.get('[data-test-id="collectionSettings"]').click()
    cy.get('[name="groupBooksOnTOC"]').click({ force: true })
    cy.get('[data-test-id="group-books-by"]').type('Custom Group Titles')
    cy.get('[data-test-id="submit-books"]').should('have.attr', 'disabled')
    cy.get('[data-test-id="save-collection-settings"]').click()
    cy.wait('@waitForReq')
    cy.get('[data-test-id="close-modal"]').click({ force: true })

    cy.get('[data-test-id="checkbox-CompleteBook"]').click()
    cy.get('[data-test-id="submit-books"]').should('not.have.attr', 'disabled')
  })
})
