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
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')

    cy.exec(`node ./scripts/seedUser.js create ${editor1.email}`)

    cy.exec(`node ./scripts/seedUser.js create ${editor2.email}`)

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${completeBook.title} xml wholebook`,
    )

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${chapterProcessedBook.title} xml chapterProcessed`,
    )

    cy.login({ ...admin, navigateTo: '/' })
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Organizations').click()
    cy.contains('div', organisation.name).click()
    // cy.url().then(url => {
    //   const orgId = url.split('/')[4]
    //   cy.exec(
    //     `node ./scripts/seedUser.js addToTeams ${editor1.username} ${orgId} editor`,
    //   )
    //   cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
    // })

    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )

    cy.contains(completeBook.title).click()
    cy.wait('@waitForReq')

    cy.url().then(url => {
      const orgId = url.split('/')[4]
      const bookId = url.split('/')[6]

      cy.exec(
        `node ./scripts/seedUser.js addToTeams ${editor2.username} ${orgId} editor ${bookId} editor`,
      )
    })

    cy.get('[data-test-id="back-link"]').click()
    cy.contains(chapterProcessedBook.title).click()
    cy.wait('@waitForReq')

    cy.url().then(url => {
      const orgId = url.split('/')[4]
      const bookId = url.split('/')[6]

      cy.exec(
        `node ./scripts/seedUser.js addToTeams ${editor1.username} ${orgId} editor ${bookId} editor`,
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

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Metadata').click()
    cy.contains('button[type="button"]', 'Upload')
    cy.contains('button[type="button"]', 'Remove')
    cy.get('[data-test-id="bookSourceType-select"]').type('Book{enter}')
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.wait('@waitForReq')

    cy.contains(
      'div[class="notification-message"]',
      'Metadata were updated successfully',
    )

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Settings').click()

    // cy.get('input[type="text"]').each(inp => {
    //   cy.get(inp).should('not.be.disabled')
    // })

    cy.get('[data-test-id="save-book-settings"]').click()
  })

  it('Chapter processed book', () => {
    cy.login(admin)
    cy.wait('@waitForReq')
    cy.get('[data-test-id="organizations-tab"]').click()
    cy.contains('div', organisation.name).click()
    cy.contains('div', chapterProcessedBook.title).click()
    // custom group
    cy.get('[data-test-id="bookSettings"]').click()
    cy.get('[data-test-id="group-chapters-into-parts-lock"]').click()
    cy.get('[name="groupChaptersInParts"]').click({ force: true })
    cy.get('[data-test-id="order-chapters-select"]').type('Manual order{enter}')
    cy.get('[data-test-id="save-book-settings"]').click()
    cy.wait('@waitForReq')
    //   // creating a component
    cy.log(' creating a component ')
    cy.get('[data-test-id="bookUpload"]').click()
    cy.get('input[type="file"]').first().attachFile(['introduction.docx'])
    cy.get('[data-test-id="book-uplaod"]').click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForTeam')

    cy.contains('div', 'New Upload').click()
    cy.wait('@waitForTeam')

    // adding an editor to the component
    cy.log(' adding an editor to the component ')
    cy.get('[data-test-id="team-tab"]').click()
    cy.get('.select__control ').type(`${editor1.username} {enter}`)
    cy.contains('button', 'Add Member').click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForReq')

    cy.get('[data-test-id="save-component-team"]').click()
    cy.wait('@waitForReq')
    cy.logout()
    cy.login(editor1)
    cy.contains('div', chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookUpload"]').should('not.exist')

    // BOOK METADATA
    cy.get('[data-test-id="bookMetadata"]').click()

    // Inputs
    cy.log('INPUTS :')

    cy.get('input[class="sc-cvbbAY fPVFON"]').each(inp => {
      const arr = ['bookSubmitId', 'objectId', 'domain']

      cy.get(inp)
        .invoke('attr', 'name')
        .then(val => {
          if (!arr.includes(val)) {
            cy.get(inp).should('not.be.disabled')
          } else {
            cy.get(inp).should('be.disabled')
          }
        })
    })

    // Text areas
    cy.log('INPUTS :')

    cy.get('.FormikElements__EditorWrapper-sc-7png5m-3').each(inp => {
      cy.get(inp).should('not.have.attr', 'disabled')
    })

    // buttons

    cy.log('BUTTONS :')

    cy.get('[class="sc-kGXeez Button__StyledButton-sc-537fkf-1 jEPpCq"]').each(
      btn => {
        // eslint-disable-next-line jest/valid-expect-in-promise
        cy.get(btn)
          .invoke('attr', 'data-test-id')
          .then(val => {
            cy.log(val)

            if (val !== 'add-grant') {
              cy.get(btn).should('not.be.disabled')
            } else {
              cy.get(btn).should('not.be.disabled')
            }
          })
      },
    )

    cy.get('[data-test-id="save-book-metadata"]').should('exist')
    cy.get('[data-test-id="cancel-book-metadata"]').click()

    // BOOK settings

    cy.get('[data-test-id="bookSettings"]').click()

    // Dropdowns
    cy.log('DROPDOWNS')

    cy.get('[class="Select__SelectWrapper-figd2c-1 ejTXlC"]').each(inp => {
      cy.get(inp)
        .invoke('attr', 'data-test-id')
        .then(val => {
          const arr = [
            'collection-select',
            'submissionType-select',
            'conversionWf-select',
            'contentType-select',
            'publisher-select',
          ]

          if (!arr.includes(val)) {
            cy.get(inp).should('not.have.attr', 'disabled')
          } else {
            cy.get(inp).should('have.attr', 'disabled')
          }
        })
    })

    // Toggles

    cy.get('[class="Toggle__ToggleWrapper-sc-1hc4adp-1 jwEQpY"]').each(
      toggle => {
        // eslint-disable-next-line jest/valid-expect-in-promise
        cy.get(toggle)
          .find('[type="checkbox"]')
          .invoke('attr', 'name')
          .then(val => {
            cy.log(val)

            const arr = [
              'bookLevelLinks',
              'tocContributors',
              'tocChapterLevelDates',
              'tocSubtitle',
              'tocAltTitle',
              'footnotesDecimal',
            ]

            if (!arr.includes(val)) {
              cy.get(toggle).should('have.attr', 'disabled')
            } else {
              cy.get(toggle).should('not.have.attr', 'disabled')
            }
          })
      },
    )

    cy.get('[data-test-id="save-book-settings"]').should('exist')
    cy.get('[data-test-id="cancel-book-metadata"]').click()

    cy.addPart()

    //   cy.log(' removing a book editor ')
    cy.get('[data-test-id="bookTeams"]').click()
    cy.get(`[data-test-id="remove-${editor1.username}"]`).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForTeam')

    cy.get('[data-test-id="save-book-team"]').click()
  })

  it('Book component page', () => {
    cy.login(admin)
    cy.contains('div', chapterProcessedBook.title).click()
    cy.contains('span', 'introduction.docx').click()
    cy.wait('@waitForReq')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Team').click()
    cy.get('[data-test-id="user-select"]').type(`editor01{enter}`)
    cy.get('[data-test-id="addMembers-btn"]').click()
    cy.get('[data-test-id="save-component-team"]').click()
    cy.wait('@waitForReq')
    cy.logout()
    cy.login(editor1)
    cy.contains('div', chapterProcessedBook.title).click()
    cy.contains('span', 'introduction.docx').click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Preview').click()
    cy.get('[data-test-id="show-feedback"]').should('exist')
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Team').click()
    cy.get('[data-test-id="user-select"]').should('exist')
    cy.get('[data-test-id="addMembers-btn"]').should('exist')
    cy.get('[data-test-id="save-component-team"]').should('exist')
    cy.contains('[type="button"]', 'Remove from team').click()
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

    cy.contains('.Tab__Item-sc-7y90hm-0', 'Metadata').click()
    cy.contains('.Tab__Item-sc-7y90hm-0', 'Errors').click()
    cy.get('[data-test-id="show-feedback"]').should('exist')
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
