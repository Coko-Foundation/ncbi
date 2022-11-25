import {
  chapterProcessedBook,
  completeBook,
  editor1,
  sysAdmin,
  organisation,
  collection,
} from '../support/credentials'

describe('SYS ADMIN role tests', () => {
  before(() => {
    cy.exec('docker exec ncbi_server_1 node ./scripts/truncateDB.js')
    cy.exec('docker exec ncbi_server_1 node ./scripts/seeds/index.js')

    cy.exec(
      `docker exec ncbi_server_1 node ./scripts/seedUser.js create ${sysAdmin.email} sysAdmin`,
    )

    cy.exec(
      `docker exec ncbi_server_1 node ./scripts/seedUser.js create ${editor1.email}`,
    )

    cy.exec(
      `docker exec ncbi_server_1 node ./scripts/createOrg.js ${organisation.name} ${completeBook.title} xml wholebook`,
    )

    cy.exec(
      `docker exec ncbi_server_1 node ./scripts/createOrg.js ${organisation.name} ${chapterProcessedBook.title} pdf chapterProcessed`,
    )
  })

  beforeEach(() => {
    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )
  })

  it('Dashboard access and actions', () => {
    cy.login({ ...sysAdmin, navigateTo: '/' })
    cy.get('[data-test-id="org-access-btn"]').should('not.exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    cy.contains('div', completeBook.title)
    cy.contains('div', chapterProcessedBook.title)
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Organizations').click()
    cy.contains('div', organisation.name)
    cy.get('[data-test-id="create-organisation"]').should('exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Users').click()
    cy.contains('[title="sysAdminUser"]', 'sysAdminUser').click()
    cy.get('[name="givenName"]').should('not.be.disabled')
    cy.get('[name="surname"]').should('not.be.disabled')
    cy.get('[name="username"]').should('not.be.disabled')
    cy.get('[name="email"]').should('not.be.disabled')
    cy.get('[name="admin"]').should('not.be.disabled')
    cy.get('[name="pdf2xmlVendor"]').should('not.be.disabled')
    cy.get('[data-test-id="orgAccess-select"]').should('exist')
  })

  it('Organisation page accesses', () => {
    cy.login({ ...sysAdmin, navigateTo: '/' })
    cy.get('[data-test-id="organizations-tab"]').click()
    cy.contains(organisation.name).click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    cy.get('[data-test-id="create-new-book"]').should('exist')
    cy.get('[data-test-id="create-new-collection"]').should('exist')
    cy.contains('div', completeBook.title)
    cy.contains('div', chapterProcessedBook.title)
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Settings').click()
    cy.get('[name="name"]').should('not.be.disabled')
    cy.get('[name="abbreviation"]').should('not.be.disabled')
    cy.get('[name="settings.type.publisher"]').should('not.be.disabled')
    cy.get('[name="settings.type.funder"]').should('not.be.disabled')
    cy.get('[name="settings.collections.funded"]').should('not.be.disabled')
    cy.get('[name="settings.collections.bookSeries"]').should('not.be.disabled')
    cy.get('[name="settings.word"]').should('not.be.disabled')
    cy.get('[name="settings.pdf"]').should('not.be.disabled')
    cy.get('[name="settings.xml"]').should('not.be.disabled')
    cy.get('[data-test-id="systemAdmins-select"]').should('exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Book Templates').click()
    cy.get('[data-test-id="template-select"]').should('exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Metadata Content')

    // Users tab
    cy.log('USERS TAB PERMISSIONS:')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Users').click()

    // eslint-disable-next-line jest/valid-expect-in-promise
    cy.url().then(url => {
      const orgId = url.split('/')[4]

      cy.exec(
        `docker exec ncbi_server_1 node ./scripts/seedUser.js addToTeams ${editor1.username} ${orgId}`,
      )
    })

    cy.reload()
    cy.contains('[title="editor01"]', editor1.username).click()
    cy.get('[name="givenName"]').should('not.be.disabled')
    cy.get('[name="surname"]').should('not.be.disabled')
    cy.get('[name="username"]').should('not.be.disabled')
    cy.get('[name="email"]').should('not.be.disabled')

    cy.get('.Toggle__ToggleWrapper-sc-1hc4adp-1').each(toggle => {
      cy.get(toggle).should('not.have.attr', 'disabled')
    })
  })

  it('Book manager page access', () => {
    cy.login({ ...sysAdmin, navigateTo: '/' })
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.get('[name="publisherName"]').type('publisher name')
    cy.get('[name="publisherLocation"]').type('location')

    cy.get('[data-test-id="publication-date-type-select"]').type(
      'Print publication {enter}',
    )

    cy.get('[data-test-id="setdate-icon"]').click({ multiple: true })
    cy.get('[data-test-id="bookSourceType-select"]').type(`Book {enter}`)
    cy.checkGrantSection(false)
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

  it('Book component page access', () => {
    cy.login({ ...sysAdmin, navigateTo: '/' })
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collection').click()
    cy.contains('div', chapterProcessedBook.title).click()
    cy.wait('@waitForReq')
    cy.contains('span', 'eh0072_3dprinting.pdf').click()

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Preview').click()
    cy.get('[data-test-id="show-feedback"]').should('exist')

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Team').click()
    cy.get('[data-test-id="user-select"]').should('exist')
    cy.get('[data-test-id="addMembers-btn"]').should('exist')
    cy.get('[data-test-id="save-component-team"]').should('exist')

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Files').click()
    cy.get('[data-test-id="upload-source-input"]').should('exist')
    cy.get('[data-test-id="upload-converted-input"]').should('exist')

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
      hasDeletePermission: true,
    })

    cy.addDeleteSection({
      sectionName: 'Images',
      uploadField: '[data-test-id="upload-images-input"]',
      uploadFilePath: ['img12.png'],
      saveBtn: '[data-test-id="save-btn"]',
      hasDeletePermission: true,
    })

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Errors').click()
    cy.get('[data-test-id="show-feedback"]').should('exist')

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Metadata').click()
    cy.checkGrantSection(false)
    cy.contains('[type="button"]', 'Save').should('exist')
  })

  it('Collection manager page access', () => {
    cy.login(sysAdmin)
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Organizations').click()
    cy.contains('div', organisation.name).click()

    cy.addCollection(
      collection.title,
      collection.publisher,
      collection.location,
      'Funded',
    )

    cy.get('[data-test-id="back-link"]').click()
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

    cy.get('[data-test-id="collection-select"]').type(
      `${collection.title}{enter}`,
    )

    cy.get('[data-test-id="save-book-settings"]').click()

    cy.wait('@waitForReq')

    cy.get('[data-test-id="back-link"]').click()
    cy.wait('@waitForReq')
    cy.contains(collection.title).click()
    cy.get('[data-test-id="collectionMetadata"]').click()
    cy.checkGrantSection(false)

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
