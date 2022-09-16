import {
  organisation,
  chapterProcessedBook,
  completeBook,
  admin,
  editor1,
  editor2,
} from '../support/credentials'

describe('Editor role tests', () => {
  before(() => {
    cy.exec('docker exec ncbi_server_1 node ./scripts/truncateDB.js')
    cy.exec('docker exec ncbi_server_1 node ./scripts/seeds/index.js')

    cy.exec(
      `docker exec ncbi_server_1 node ./scripts/seedUser.js create ${editor1.email}`,
    )

    cy.exec(
      `docker exec ncbi_server_1 node ./scripts/seedUser.js create ${editor2.email}`,
    )

    cy.exec(
      `docker exec ncbi_server_1 node ./scripts/createOrg.js ${organisation.name} ${completeBook.title} xml wholebook`,
    )

    cy.exec(
      `docker exec ncbi_server_1 node ./scripts/createOrg.js ${organisation.name} ${chapterProcessedBook.title} xml chapterProcessed`,
    )

    cy.login(admin)
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Organizations').click()

    cy.contains('div', organisation.name).click()

    cy.url().then(url => {
      const orgId = url.split('/')[4]

      cy.exec(
        `docker exec ncbi_server_1 node ./scripts/seedUser.js addToTeams ${editor1.username} ${orgId} editor`,
      )

      cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    })

    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )

    cy.contains(completeBook.title).click()
    cy.wait('@waitForReq')

    cy.url().then(url => {
      const orgId = url.split('/')[4]
      const bookId = url.split('/')[6]

      cy.log(
        `docker exec ncbi_server_1 node ./scripts/seedUser.js addToTeams ${editor2.username} ${orgId} editor ${bookId} editor`,
      )

      cy.exec(
        `docker exec ncbi_server_1 node ./scripts/seedUser.js addToTeams ${editor2.username} ${orgId} editor ${bookId} editor`,
      )
    })
  })

  beforeEach(() => {
    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )
  })

  it('Organisation access and actions', () => {
    cy.login(editor1)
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
    cy.contains(`[title=${editor1.username}]`, editor1.username).click()
    cy.get('[name="givenName"]').should('be.disabled')
    cy.get('[name="surname"]').should('be.disabled')
    cy.get('[name="username"]').should('be.disabled')
    cy.get('[name="email"]').should('be.disabled')

    cy.get('.Toggle__ToggleWrapper-sc-1hc4adp-1').each(toggle => {
      cy.get(toggle).should('have.attr', 'disabled')
    })
  })

  it('Wholebook book manager', () => {
    cy.login(editor2)
    cy.contains(completeBook.title).click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Preview').click()
    cy.get('[data-test-id="show-feedback"]').click()

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Team').click()
    cy.get('[data-test-id="user-select"]').should('exist')
    cy.get('[data-test-id="addMembers-btn"]').should('exist')
    cy.get('[data-test-id="save-book-team"]').should('exist')

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Files').click()
    cy.get('[data-test-id="upload-source-input"]').should('exist')
    cy.get('[data-test-id="upload-converted-input"]').should('not.exist')

    cy.addDeleteSection({
      sectionName: 'Bookshelf Display PDFs',
      uploadField: '[data-test-id="upload-displayPDFs-input"]',
      uploadFilePath: ['img12.png'],
      saveBtn: '[data-test-id="bookshelf-display-pdfs-save-btn"]',
      hasDeletePermission: true,
    })

    cy.addDeleteSection({
      sectionName: 'Supplementary',
      uploadField: '[data-test-id="upload-supplementary-input"]',
      uploadFilePath: ['img12.png'],
      saveBtn: '[data-test-id="supplementary-save-btn"]',
      hasDeletePermission: false,
    })

    cy.addDeleteSection({
      sectionName: 'Images',
      uploadField: '[data-test-id="upload-images-input"]',
      uploadFilePath: ['img12.png'],
      saveBtn: '[data-test-id="images-save-btn"]',
      hasDeletePermission: false,
    })
  })
})

// let componentUrl

// it('creating a book component', () => {
//   cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
//     'waitForFetch',
//   )

//   cy.login(admin)
//   cy.wait('@waitForFetch')
//   cy.get('[data-test-id="organizations-tab"]').click()
//   cy.contains('div', organisation.name).click()
//   cy.contains('div', chapterProcessedBook.title).click()

//   //  removing a book editor
//   cy.log(' removing a book editor ')
//   cy.get('[data-test-id="bookTeams"]').click()
//   cy.get(`[data-test-id="remove-${generalUser.username}"]`).click()

//   cy.intercept({
//     method: 'POST',
//     url: 'http://localhost:3000/graphql',
//   }).as('waitForTeam')

//   cy.get('[data-test-id="save-book-team"]').click()
//   cy.wait('@waitForTeam')
//   cy.get('[data-test-id="cancel-book-metadata"]').click()
//   //

//   // creating a component
//   cy.log(' creating a component ')
//   cy.get('[data-test-id="bookUpload"]').click()
//   cy.get('input[type="file"]').first().attachFile(['introduction.docx'])
//   cy.get('[data-test-id="book-uplaod"]').click()

//   cy.intercept({
//     method: 'POST',
//     url: 'http://localhost:3000/graphql',
//   }).as('waitForTeam')

//   cy.contains('div', 'New Upload').click()
//   cy.wait('@waitForTeam')
//   //

//   // adding an editor to the component
//   cy.log(' adding an editor to the component ')
//   cy.get('[data-test-id="team-tab"]').click()
//   cy.get('.select__control ').type(`${generalUser.givenName} {enter}`)
//   cy.contains('button', 'Add Member').click()

//   cy.intercept({
//     method: 'POST',
//     url: 'http://localhost:3000/graphql',
//   }).as('waitForCompTeam')

//   cy.get('[data-test-id="save-component-team"]').click()
//   cy.wait('@waitForCompTeam')
//   cy.get('[data-test-id="files-tab"]').click()

//   cy.url().then(urlString => {
//     componentUrl = urlString
//   })
// })

// it('checking book component as an editor for the component', () => {
//   cy.visit(componentUrl)
//   cy.get('input[name="username"]').type(generalUser.username)
//   cy.get('input[name="password"]').type(generalUser.password)
//   cy.get('button[type="submit"]').click()
//   cy.get('[data-test-id="preview-tab"]').should('exist')
//   cy.get('[data-test-id="team-tab"]').should('exist')
//   cy.get('[data-test-id="files-tab"]').should('exist')
//   cy.get('[data-test-id="files-tab"]').click()
//   cy.contains('a', 'introduction.docx')
//   cy.get('[data-test-id="metadata-tab"]').should('exist')
//   cy.get('[data-test-id="errors-tab"]').should('exist')
//   cy.get('[data-test-id="back-link"]').click()
//   cy.contains(chapterProcessedBook.title)
//   cy.contains('front Matter')
//   cy.contains('body')
//   cy.contains('back Matter')
//   cy.get('[data-test-id="bookMetadata"]').should('exist')
//   cy.get('[data-test-id="bookSettings"]').should('exist')
//   cy.get('[data-test-id="book-toc"]').should('exist')
// })
