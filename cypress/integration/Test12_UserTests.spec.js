import {
  admin,
  chapterProcessedBook,
  organisation,
  generalUser,
} from '../support/credentials'

describe('User permissions', () => {
  let componentUrl = ''

  before(() => {
    cy.exec('node ./scripts/truncateDB.js')
    cy.exec('node ./scripts/seeds/index.js')

    cy.exec(
      `node ./scripts/createOrg.js ${organisation.name} ${chapterProcessedBook.title} pdf`,
    )

    cy.exec(`node ./scripts/seedUser.js create sysAdminUser@gmail.com sysAdmin`)
  })

  it('Fails if required fields not filled in', () => {
    cy.visit('/signup')
    cy.get('input[name="username"]').focus().blur()
    cy.get('input[name="email"]').focus().blur()
    cy.get('input[name="password"]').focus().blur()
    cy.get('button[type="submit"]').should('be.disabled')
    cy.get('button[type="submit"]').click({ force: true })
    cy.contains('Register')
  })

  it('Doesn`t logs in the user with wrong credentials', () => {
    cy.visit('/login')

    cy.get('input[name="username"]').type(admin.username)
    cy.get('input[name="password"]').type(`-----`)
    cy.get('button[type="submit"]').click()

    cy.url().should('eq', `${Cypress.config().baseUrl}/login`)
    cy.contains('Something went wrong')
  })

  it('Register a user', () => {
    cy.addUser(generalUser)
  })

  it('Request organisation', () => {
    cy.login(generalUser)
    cy.get('[data-test-id="org-access-btn"]').click({ force: true })
    cy.contains('div', 'Organization Access')
    cy.get('.select__control ').type(`${organisation.name} {enter}`)
    // cy.contains('.select__option ', organisation.name)
    cy.get('[data-test-id="request-access"]').click()
    cy.contains('div', 'Request Submitted')
    // cy.get('[data-test-id="org-access-btn"]').click({ force: true })
    // cy.get('.select__control').type(organisation2.name)
    // cy.contains('div', 'No options')
  })

  it('accepting user into the org', () => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
    cy.contains(organisation.name).click()
    cy.get('[data-test-id="users-tab"]').click()

    cy.get('[data-test-id="search"]').type(generalUser.username, {
      force: true,
    })

    cy.contains('[aria-colindex="7"]', 'Pending')
    cy.get('[data-test-id="search"]').clear()

    cy.contains('div', generalUser.username).click()

    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )

    cy.get('[data-test-id="accept-user-modal"]').click()
    cy.wait('@waitForReq')
    cy.get('[data-test-id="close-modal"]').click({ force: true })

    cy.get('[data-test-id="search"]').type(generalUser.username, {
      force: true,
    })

    cy.contains('[aria-colindex="7"]', 'Accepted')
  })

  it('user without role permissions ', () => {
    cy.login(generalUser)
    cy.get('[data-test-id="books-and collections-tab"]').should('exist')
    cy.get('[data-test-id="create-new-book"]').should('not.exist')
    cy.get('[data-test-id="users-tab"]').should('not.exist')
    cy.get('[data-test-id="create-new-collection"]').should('not.exist')
    cy.contains('div', chapterProcessedBook.title).click()
    cy.contains('div', "You don't have sufficient permissions")
    cy.get('[data-test-id="bookMetadata"]').should('not.exist')
    cy.get('[data-test-id="bookSettings"]').should('not.exist')
    cy.get('[data-test-id="bookTeams"]').should('not.exist')
  })

  it('updating user privelage', () => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
    cy.contains(organisation.name).click()
    cy.get('[data-test-id="users-tab"]').click()
    cy.contains('div', generalUser.username).click()
    cy.get('input[name="editor"]').click({ force: true })
    cy.get('[data-test-id="saveUserModal"]').click()
    cy.contains('div', 'Success')
    cy.contains('div', `User ${generalUser.givenName} modified succesfully`)
    cy.get('[data-test-id="close-modal"]').click({ force: true })

    cy.get('[data-test-id="search"]').type(generalUser.username, {
      force: true,
    })

    cy.contains('[aria-colindex="6"]', 'Editor')
  })

  it('user with editor privelages', () => {
    cy.login(generalUser)
    cy.get('[data-test-id="create-new-collection"]').should('not.exist')
    cy.get('[data-test-id="create-new-book"]').should('exist')
    cy.get('[data-test-id="books-and collections-tab"]').should('exist')
    cy.get('[data-test-id="create-new-collection"]').should('not.exist')
    cy.get('[data-test-id="settings-tab"]').should('exist')
    cy.get('[data-test-id="book-templates-tab"]').should('not.exist')
    cy.get('[data-test-id="metadata-content-tab"]').should('not.exist')
    cy.get('[data-test-id="users-tab"]').should('exist')
    cy.addBook('Editors book', 'PDF', 'Complete books and documents')
    cy.get('[data-test-id="team-tab"]').click()
    cy.contains('div', `${generalUser.givenName} ${generalUser.surname}`)
    // cy.contains(collection.title).click()
    // cy.contains('You do not have sufficient permissions to access this page')
  })

  it('making an editor a member of the book', () => {
    cy.login(admin)
    // cy.contains('div', organisation.name).click()
    cy.contains('div', chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookTeams"]').click()
    cy.get('.select__control ').type(`${generalUser.givenName} {enter}`)
    cy.contains('button', 'Add Member').click()
    cy.get('[data-test-id="save-book-team"]').click()
  })

  it('loging in as member of the book', () => {
    cy.login(generalUser)
    // cy.contains('div', organisation.name).click()
    cy.contains('div', chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').should('exist')
    cy.get('[data-test-id="bookSettings"]').should('exist')
    cy.get('[data-test-id="bookTeams"]').should('exist')
    cy.get('[data-test-id="book-toc"]').should('exist')
  })

  it('Checking grants section for different roles', () => {
    const checkGrants = disabled => {
      // cy.contains(organisation.name).click()
      const shoudlBe = disabled ? '' : 'not.'
      cy.contains(chapterProcessedBook.title).click()
      cy.get('[data-test-id="bookMetadata"]').click()
      cy.get('[data-test-id="funding"]').scrollIntoView()
      cy.get('[data-test-id="add-grant"]').should(`${shoudlBe}be.disabled`)
    }

    cy.exec('node ./scripts/seedUser.js create orgAdminUser@gmail.com')

    cy.log('ROLE: EDITOR')
    cy.login(generalUser)
    checkGrants(true)

    cy.log('ROLE: SYSADMIN')
    cy.login({ username: 'sysAdminUser', password: 'Password@123' })
    cy.contains(organisation.name).click()

    // eslint-disable-next-line jest/valid-expect-in-promise
    cy.url().then(url => {
      const orgId = url.split('/')[4]

      cy.exec(
        `node ./scripts/seedUser.js addToTeams orgAdminUser ${orgId} orgAdmin`,
      )
    })

    cy.reload()
    cy.visit('/dashboard')
    checkGrants(false)

    cy.log('ROLE: ORGADMIN')
    cy.login({ username: 'orgAdminUser', password: 'Password@123' })
    checkGrants(true)
  })

  it('creating a book component', () => {
    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForFetch',
    )

    cy.login(admin)
    cy.wait('@waitForFetch')
    cy.get('[data-test-id="organizations-tab"]').click()
    cy.contains('div', organisation.name).click()
    cy.contains('div', chapterProcessedBook.title).click()

    //  removing a book editor
    cy.log(' removing a book editor ')
    cy.get('[data-test-id="bookTeams"]').click()
    cy.get(`[data-test-id="remove-${generalUser.username}"]`).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForTeam')

    cy.get('[data-test-id="save-book-team"]').click()
    cy.wait('@waitForTeam')
    cy.get('[data-test-id="cancel-book-metadata"]').click()
    //

    // creating a component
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
    //

    // adding an editor to the component
    cy.log(' adding an editor to the component ')
    cy.get('[data-test-id="team-tab"]').click()
    cy.get('.select__control ').type(`${generalUser.givenName} {enter}`)
    cy.contains('button', 'Add Member').click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForCompTeam')

    cy.get('[data-test-id="save-component-team"]').click()
    cy.wait('@waitForCompTeam')
    cy.get('[data-test-id="files-tab"]').click()

    cy.url().then(urlString => {
      componentUrl = urlString
    })
  })

  it('checking book component as an editor for the component', () => {
    cy.visit(componentUrl)
    cy.get('input[name="username"]').type(generalUser.username)
    cy.get('input[name="password"]').type(generalUser.password)
    cy.get('button[type="submit"]').click()
    cy.get('[data-test-id="preview-tab"]').should('exist')
    cy.get('[data-test-id="team-tab"]').should('exist')
    cy.get('[data-test-id="files-tab"]').should('exist')
    cy.get('[data-test-id="files-tab"]').click()
    cy.contains('a', 'introduction.docx')
    cy.get('[data-test-id="metadata-tab"]').should('exist')
    cy.get('[data-test-id="errors-tab"]').should('exist')
    cy.get('[data-test-id="back-link"]').click()
    cy.contains(chapterProcessedBook.title)
    cy.contains('front Matter')
    cy.contains('body')
    cy.contains('back Matter')
    cy.get('[data-test-id="bookMetadata"]').should('exist')
    cy.get('[data-test-id="bookSettings"]').should('exist')
    cy.get('[data-test-id="book-toc"]').should('exist')
  })

  describe('PDF2XML vendor permissions', () => {
    before(() => {
      cy.exec(
        'node ./scripts/seedUser.js create pdfVendor@gmail.com pdf2xmlVendor',
      )

      cy.exec('node ./scripts/createOrg.js newOrg56 newBook76 pdf wholebook')
    })

    beforeEach(() => {})

    it('Files tab', () => {
      cy.login(admin)

      cy.contains('newOrg56').click()
      cy.contains('newBook76').click()
      cy.contains('.Tab__Item-sc-7y90hm-0', 'Files').click()

      cy.get('[data-test-id="upload-source-input"]').attachFile(
        '/pdfwf/wholebook/rethinking.pdf',
      )

      cy.intercept({
        method: 'POST',
        url: 'http://localhost:3000/graphql',
      }).as('waitForUpload')

      cy.get('[data-test-id="source-save-btn"]').click()
      cy.wait('@waitForUpload')
      cy.login({ username: 'pdfVendor', password: 'Password@123' })
      cy.contains('newOrg56').click()
      cy.contains('newBook76').click()
      cy.contains('.Tab__Item-sc-7y90hm-0', 'Files').click()

      cy.get('[data-test-id="submit-btn"]').should('not.exist')
      cy.get('[data-test-id="upload-source-input"]').should('not.exist')

      cy.get('[data-test-id="upload-converted-input"]').attachFile(
        '/pdfwf/wholebook/rethinking.xml',
      )

      cy.get('[data-test-id="converted-save-btn"]').click()
      cy.wait('@waitForUpload')

      cy.reload()
      cy.get('[data-test-id="upload-displayPDFs-input"]').should('exist')
      cy.get('[data-test-id="upload-supplementary-input"]').should('exist')
      cy.get('[data-test-id="upload-images-input"]').should('exist')
      cy.get('[data-test-id="upload-support-input"]').should('not.exist')

      cy.get('[data-test-id=reload-preview-btn').should('not.be.disabled')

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

    it('metadata', () => {
      cy.login({ username: 'pdfVendor', password: 'Password@123' })
      cy.contains('.Tab__Item-sc-7y90hm-0', 'Books and collections').click()
      cy.contains(chapterProcessedBook.title).click()
      cy.get('[data-test-id="bookMetadata"]').click()

      // Inputs
      cy.log('INPUTS :')

      cy.get('input[class="sc-cvbbAY fPVFON"]').each(inp => {
        cy.get(inp).should('be.disabled')
      })

      // Text areas
      cy.log('INPUTS :')

      cy.get('.FormikElements__EditorWrapper-sc-7png5m-3').each(inp => {
        cy.get(inp).should('have.attr', 'disabled')
      })

      // buttons

      cy.log('BUTTONS :')

      cy.get(
        '[class="sc-kGXeez Button__StyledButton-sc-537fkf-1 eqUKom"]',
      ).each(btn => {
        cy.get(btn).should('be.disabled')
      })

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
})
