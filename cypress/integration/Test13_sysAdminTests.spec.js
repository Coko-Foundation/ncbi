import {
  chapterProcessedBook,
  completeBook,
  editor,
  sysAdmin,
  organisation,
} from '../support/credentials'

describe('SYS ADMIN role tests', () => {
  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')

    cy.exec(`node ./scripts/seedUser.js create ${sysAdmin.email} sysAdmin`)

    cy.exec(`node ./scripts/seedUser.js create ${editor.email}`)

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${completeBook.title} xml wholebook`,
    )

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${chapterProcessedBook.title} xml chapterProcessed`,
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

  it('organisation page', () => {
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
        `node ./scripts/seedUser.js addToTeams ${editor.username} ${orgId}`,
      )
    })

    cy.reload()
    cy.contains('[title="editor01"]', editor.username).click()
    cy.get('[name="givenName"]').should('not.be.disabled')
    cy.get('[name="surname"]').should('not.be.disabled')
    cy.get('[name="username"]').should('not.be.disabled')
    cy.get('[name="email"]').should('not.be.disabled')
    cy.get('[name="orgAdmin"]').should('not.be.disabled')
    cy.get('[name="editor"]').should('not.be.disabled')
    cy.contains('Organization membership')
    cy.get('[name="enabled"]').should('not.be.disabled')
  })

  it('Book manager page', () => {
    cy.login({ ...sysAdmin, navigateTo: '/' })
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.get('[name="publisherName"]').type('publisher name')
    cy.get('[name="publisherLocation"]').type('location')

    cy.get('[data-test-id="publication-date-type-select"]').type(
      'Print publication {enter}',
    )

    cy.get('[data-test-id="today-date-icon"]').click({ multiple: true })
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

  it('Book component page', () => {
    cy.login({ ...sysAdmin, navigateTo: '/' })
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collection').click()
    cy.contains('div', chapterProcessedBook.title).click()
    cy.contains('span', 'eh0072_3dprinting.pdf').click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Preview').click()
    cy.get('[data-test-id="show-feedback"]').should('exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Team').click()
    cy.get('[data-test-id="user-select"]').should('exist')
    cy.get('[data-test-id="addMembers-btn"]').should('exist')
    cy.get('[data-test-id="save-component-team"]').should('exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Files')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Errors').click()
    cy.get('[data-test-id="show-feedback"]').should('exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Metadata').click()
    // cy.get('[data-test-id="uploadcover"]').should('not.be.disabled')
    cy.checkGrantSection(false)
    cy.contains('[type="button"]', 'Save').should('exist')
  })
})
