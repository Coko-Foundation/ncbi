/* eslint-disable jest/no-commented-out-tests */
const {
  admin,
  organisation,
  organisation2,
  workflows,
  completeBook,
  chapterProcessedBook,
  generalUser,
  collection,
} = require('../support/credentials')

describe('System Admin pages (Organisation)', () => {
  //   before(() => {
  //     cy.exec('node ./scripts/truncateDB.js')
  //     cy.exec('node ./scripts/seeds/index.js')
  //   })
  const wfIndex1 = Math.floor(Math.random() * (2 - 0 + 1)) + 0
  let wfIndex2 = wfIndex1

  if ((wfIndex1 >= 1 && wfIndex1 < 2) || wfIndex1 === 0) {
    wfIndex2 = wfIndex1 + 1
  } else if (wfIndex1 > 0 && wfIndex1 <= 2) {
    wfIndex2 = wfIndex1 - 1
  }

  beforeEach(() => {
    cy.login(admin)
    // cy.visit('/dashboard')
    // cy.url().should('eq', `${Cypress.config().baseUrl}/dashboard`)

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('getOrganisations')

    cy.get('[data-test-id="organizations-tab"]').click()
    cy.wait('@getOrganisations')
  })

  it('Validates create of organisation', () => {
    cy.contains('Organizations').click({ force: true })
    cy.get('button[data-test-id="create-new-organisation"]').click()
    cy.contains('New Organization')
    cy.get('input[name="name"]').focus().blur()
    cy.get('input[name="abbreviation"]').focus().blur()
    cy.get('input[name="settings.type.funder"]').should('have.value', 'false')

    cy.get('input[name="settings.type.publisher"]').should(
      'have.value',
      'false',
    )

    cy.get('button[data-test-id="save-new-organisation"]').click()
    cy.contains('Name is required')
    cy.contains('Abbreviated name is required')
    cy.get('button[data-test-id="cancel-new-organisation"]').click()
  })

  it('Creating a new organisation ', () => {
    cy.addOrganisation(organisation)
  })

  it('Searching a organisation ', () => {
    cy.addOrganisation(organisation2)
    cy.get('[placeholder="Search"]').type(organisation2.name)
    cy.contains(organisation2.name)
    cy.contains(organisation.name).should('not.exist')
  })

  it('Updating collection settings', () => {
    cy.contains(organisation.name).click()
    cy.contains('div', 'Settings').click()
    cy.get(`[${workflows[wfIndex1].selector}]`).click({ force: true })
    cy.get(`input[${workflows[wfIndex2].selector}]`).click({ force: true })

    cy.get('input[name="settings.collections.funded"]').click({ force: true })

    cy.get('input[name="settings.collections.bookSeries"]').click({
      force: true,
    })

    cy.get('input[name="settings.type.funder"]').click({ force: true })
    cy.get('input[name="settings.type.publisher"]').click({ force: true })

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForSave')

    cy.get('[data-test-id="save-edit-organisation"]').click({ force: true })
    cy.wait('@waitForSave')
    cy.contains('.notification-title', 'Success')

    cy.contains(
      '.notification-container-top-right',
      'Organization was updated succesfully',
    )
  })

  it('Checking the collection settings are retained', () => {
    cy.contains(organisation.name).click()
    cy.contains('div', 'Settings').click()
    cy.get(`[${workflows[wfIndex1].selector}]`).should('have.value', 'true')

    cy.get('input[name="settings.collections.bookSeries"]').should(
      'have.value',
      'true',
    )

    cy.get(`input[${workflows[wfIndex2].selector}]`).should(
      'have.value',
      'true',
    )

    cy.get('input[name="settings.type.publisher"]').should('have.value', 'true')
  })

  // it("Select and Delete all",()=>{
  //   cy.get('div[data-test-id="select-all"]').click()
  //   cy.get('[data-test-id="bulk-delete-organisations"]').click()
  //   cy.contains("h4","Are you sure you want to delete organizations?");
  //   cy.get('[data-test-id="confirmation-confirm"]').click();
  //   cy.contains(".notification-title","Success")
  //   cy.contains(".notification-container-top-right","Organizations were deleted");
  // });

  it('validating create book form', () => {
    cy.contains(organisation.name).click()
    cy.get('[data-test-id="create-new-book"]').click()
    cy.get('[name="title"]').focus().blur()
    cy.contains('div', 'Title is required')

    if (
      workflows[wfIndex1].name !== 'Word' &&
      workflows[wfIndex2].name !== 'Word'
    ) {
      cy.contains('span', 'Word').should('have.attr', 'disabled')
    } else {
      cy.contains('span', 'Word').should('not.have.attr', 'disabled')
    }

    if (
      workflows[wfIndex1].name !== 'PDF' &&
      workflows[wfIndex2].name !== 'PDF'
    ) {
      cy.contains('span', 'PDF').should('have.attr', 'disabled')
    } else {
      cy.contains('span', 'PDF').should('not.have.attr', 'disabled')
    }

    if (
      workflows[wfIndex1].name !== 'XML' &&
      workflows[wfIndex2].name !== 'XML'
    ) {
      cy.contains('span', 'XML').should('have.attr', 'disabled')
    } else {
      cy.contains('span', 'XML').should('not.have.attr', 'disabled')
    }

    cy.contains('button', 'Next').click()
    cy.contains('div', 'Conversion workflow is required')
    cy.contains('div', 'Submission type is required')
  })

  it('creating a complete book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      completeBook.title,
      workflows[wfIndex1].name,
      'Complete books and documents',
    )
  })

  it('creating a chapter processed book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      chapterProcessedBook.title,
      workflows[wfIndex2].name,
      'Individual chapters',
    )
  })

  it('search and filtering books', () => {
    cy.contains(organisation.name).click()
    cy.contains('div', 'Books and collections').click()
    cy.get('[placeholder="Search"]').type(completeBook.title)
    cy.get('[data-test-id="show-filter-checkbox"]').click()

    cy.get('[data-test-id="source-select"]').type(
      `${workflows[wfIndex1].name}{enter}`,
    )

    cy.get('[data-test-id="type-select"]').type('Book{enter}')
    cy.get('[data-test-id="status-select"]').type('New Book{enter}')
    cy.get(`${workflows[wfIndex2].name.toLowerCase()}`).should('not.exist')
    cy.get('[data-test-id="collection"]').should('not.exist')
  })

  it('validation create collection form', () => {
    cy.contains(organisation.name).click()
    cy.get('[data-test-id="create-new-collection"]').click()
    cy.get('[data-test-id="collection-type"]').click()
    cy.get('.ProseMirror').click()
    cy.contains('div', 'Collection type is required')
    cy.get('[name="publisherName"]').focus().blur()
    cy.contains('div', 'Publisher name is required')
    cy.get('[name="publisherLocation"]').focus().blur()
    cy.get('[data-test-id="pubdate-type-select"]').click()
    cy.get('[data-test-id="wholeBookSourceType-select"]').click()

    cy.get(
      '[data-test-id="chapterProcessedSourceType-select"]',
    ).scrollIntoView()

    cy.get('input[data-test-id="start-month"]').focus().blur()
    cy.contains('div', 'Date of publication is required')
    cy.get('[data-test-id="chapterProcessedSourceType-select"]').click()
    cy.contains('button', 'Next').click({ force: true })
    cy.contains('div', 'Publication date type is required')
    cy.contains('div', 'Whole book source type is required')
    cy.contains('div', 'Chapter processed source type is required')
    cy.get('[data-test-id="collection-type"]').scrollIntoView()
    cy.contains('div', 'Title is required')
  })

  it('create an organisation', () => {
    cy.contains(organisation.name).click()

    cy.addCollection(
      collection.title,
      collection.publisher,
      collection.location,
    )
  })

  it('adding book to a collection', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookSettings"]').click()

    cy.get('[data-test-id="collection-select"]').type(
      `${collection.title} {enter}`,
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('updateSettings')

    cy.get('[data-test-id="save-book-settings"]').click()
    cy.wait('@updateSettings')
  })

  it('checking if the book is added to the collection', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForCollections')

    cy.contains(collection.title).click()
    cy.wait('@waitForCollections')
    cy.contains('div', chapterProcessedBook.title)
  })

  it('collection settings', () => {
    cy.contains(organisation.name).click()
    cy.contains(collection.title).click()
    cy.get('[data-test-id="collectionSettings"]').click()
    cy.get('[name="publisherUrl"]').clear().type('https://www.google.com/')
    cy.get('[name="citationSelfUrl"]').clear().type('https://www.yahoo.com/')
    cy.get('[data-test-id="order-books-by"]').type(`Title {enter}`)
    cy.get('input[name="tocContributors"]').click({ force: true })
    cy.get('[name="tocFullBookCitations"]').click({ force: true })
    cy.get('[name="groupBooksOnTOC"]').click({ force: true })

    cy.get('[data-test-id="group-books-by"]').type(
      `Custom Group Titles {enter}`,
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForSave')

    cy.get('[data-test-id="save-collection-settings"]').click()
    cy.wait('@waitForSave')
  })

  it('checking if the collection settings values are retained', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    cy.contains(collection.title).click()
    cy.wait('@waitForbooks')
    cy.get('[data-test-id="collectionSettings"]').click()

    cy.get('[name="publisherUrl"]').should(
      'have.value',
      'https://www.google.com/',
    )

    cy.get('[name="citationSelfUrl"]').should(
      'have.value',
      'https://www.yahoo.com/',
    )

    cy.get('[name="groupBooksOnTOC"]').should('have.value', 'true')
    cy.get('[name="groupBooksBy"]').should('have.value', 'customGroupTitles')
    cy.get('[name="orderBooksBy"]').should('have.value', 'title')
    cy.get('input[name="tocContributors"]').should('have.value', 'true')
    cy.get('[name="tocFullBookCitations"]').should('have.value', 'true')
    cy.contains('button', 'Save').click({ force: true })
  })

  it('Testing custom groups', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForCol')

    cy.wait('@waitForCol')
    cy.contains(collection.title).click()
    cy.get('[data-test-id="addBookPart"]').click({ force: true })
    cy.get('input[name="title"]').type(`group1`)
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.contains('div', 'Success')

    cy.get(`[data-test-id="checkbox-${chapterProcessedBook.title}"]`).click({
      force: true,
    })

    cy.get('[data-test-id="move-chapters-to"]').click()
    cy.get('.css-g1d714-ValueContainer').type(`group1 {enter}`)
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.contains('div', chapterProcessedBook.title)

    cy.get('[data-test-id="extended-icon-chevron-down"]').click({
      multiple: true,
    })

    cy.contains(chapterProcessedBook.title).should('not.exist')
  })

  it('validation create collection form', () => {
    cy.contains(organisation.name).click()
    cy.get('[data-test-id="create-new-collection"]').click()
    cy.get('[data-test-id="collection-type"]').click()
    cy.get('.ProseMirror').click()
    cy.contains('div', 'Collection type is required')
    cy.get('[name="publisherName"]').focus().blur()
    cy.contains('div', 'Publisher name is required')
    cy.get('[name="publisherLocation"]').focus().blur()
    cy.get('[data-test-id="pubdate-type-select"]').click()
    cy.get('[data-test-id="wholeBookSourceType-select"]').click()

    cy.get(
      '[data-test-id="chapterProcessedSourceType-select"]',
    ).scrollIntoView()

    cy.get('input[data-test-id="start-month"]').focus().blur()
    cy.contains('div', 'Date of publication is required')
    cy.get('[data-test-id="chapterProcessedSourceType-select"]').click()
    cy.contains('button', 'Next').click({ force: true })
    cy.contains('div', 'Publication date type is required')
    cy.contains('div', 'Whole book source type is required')
    cy.contains('div', 'Chapter processed source type is required')
    cy.get('[data-test-id="collection-type"]').scrollIntoView()
    cy.contains('div', 'Title is required')
  })

  it('create an organisation', () => {
    cy.contains(organisation.name).click()

    cy.addCollection(
      collection.title,
      collection.publisher,
      collection.location,
    )
  })

  it('adding book to a collection', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookSettings"]').click()

    cy.get('[data-test-id="collection-select"]').type(
      `${collection.title} {enter}`,
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('updateSettings')

    cy.get('[data-test-id="save-book-settings"]').click()
    cy.wait('@updateSettings')
  })

  it('checking if the book is added to the collection', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForCollections')

    cy.contains(collection.title).click()
    cy.wait('@waitForCollections')
    cy.contains('div', chapterProcessedBook.title)
  })

  it('collection settings', () => {
    cy.contains(organisation.name).click()
    cy.contains(collection.title).click()
    cy.get('[data-test-id="collectionSettings"]').click()
    cy.get('[name="publisherUrl"]').clear().type('https://www.google.com/')
    cy.get('[name="citationSelfUrl"]').clear().type('https://www.yahoo.com/')
    cy.get('[data-test-id="order-books-by"]').type(`Title {enter}`)
    cy.get('input[name="tocContributors"]').click({ force: true })
    cy.get('[name="tocFullBookCitations"]').click({ force: true })

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForSave')

    cy.get('[data-test-id="save-collection-settings"]').click()
    cy.wait('@waitForSave')
  })

  it('checking if the collection settings values are retained', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    cy.contains(collection.title).click()
    cy.wait('@waitForbooks')
    cy.get('[data-test-id="collectionSettings"]').click()

    cy.get('[name="publisherUrl"]').should(
      'have.value',
      'https://www.google.com/',
    )

    cy.get('[name="citationSelfUrl"]').should(
      'have.value',
      'https://www.yahoo.com/',
    )

    cy.get('[name="orderBooksBy"]').should('have.value', 'title')
    cy.get('input[name="tocContributors"]').should('have.value', 'true')
    cy.get('[name="tocFullBookCitations"]').should('have.value', 'true')
    cy.contains('button', 'Save').click({ force: true })
  })
})

describe('User test', () => {
  // var componentUrl=""
  it('Register a user', () => {
    cy.addUser(generalUser)
  })

  it('Request organisation', () => {
    cy.login(generalUser)
    cy.get('[data-test-id="org-access-btn"]').click()
    cy.contains('div', 'Organization Access')
    cy.get('.select__control ').type(`${organisation.name} {enter}`)
    // cy.contains('.select__option ', organisation.name)
    cy.get('[data-test-id="request-access"]').click()
    cy.contains('div', 'Request Submitted')
    cy.contains('button', 'Organization Access').click()
    cy.get('.select__control').type(organisation2.name)
    cy.contains('div', 'No options')
  })

  it('accepting user into the org', () => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
    cy.contains(organisation.name).click()
    cy.get('[data-test-id="users-tab"]').click()
    cy.contains('div', generalUser.username).click()

    cy.intercept({ method: 'POST', url: 'http://localhost:3000/graphql' }).as(
      'waitForReq',
    )

    cy.get('[data-test-id="accept-user-modal"]').click()
    cy.wait('@waitForReq')
  })

  it('user without role permissions ', () => {
    cy.login(generalUser)
    cy.contains('div', organisation.name).click()
    cy.get('[data-test-id="create-new-book"]').should('not.exist')
    cy.get('[data-test-id="users-tab"]').should('not.exist')
    cy.get('[data-test-id="create-new-collection"]').should('not.exist')
    cy.get('[data-test-id="books-and collections-tab"]').should('exist')
    cy.contains('div', chapterProcessedBook.title).click()
    cy.contains('div', 'You are not assigned any role yet')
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
  })

  it('user with editor privelages', () => {
    cy.login(generalUser)
    cy.contains('div', organisation.name).click()
    cy.get('[data-test-id="create-new-collection"]').should('not.exist')
    cy.get('[data-test-id="create-new-book"]').should('exist')
    cy.get('[data-test-id="books-and collections-tab"]').should('exist')
    cy.get('[data-test-id="create-new-collection"]').should('not.exist')
    cy.get('[data-test-id="settings-tab"]').should('not.exist')
    cy.get('[data-test-id="book-templates-tab"]').should('not.exist')
    cy.get('[data-test-id="metadata-content-tab"]').should('not.exist')
    cy.get('[data-test-id="users-tab"]').should('exist')
    cy.contains(collection.title).click()
    cy.contains('You do not have sufficient permissions to access this page')
  })

  it('making an editor a member of the book', () => {
    cy.login(admin)
    cy.contains('div', organisation.name).click()
    cy.contains('div', chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookTeams"]').click()
    cy.get('.select__control ').type(`${generalUser.givenName} {enter}`)
    cy.contains('button', 'Add Member').click()
    cy.get('[data-test-id="save-book-team"]').click()
  })

  it('loging in as member of the book', () => {
    cy.login(generalUser)
    cy.contains('div', organisation.name).click()
    cy.contains('div', chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').should('exist')
    cy.get('[data-test-id="bookSettings"]').should('exist')
    cy.get('[data-test-id="bookTeams"]').should('exist')
    cy.get('[data-test-id="book-toc"]').should('exist')
  })

  //  it.only("creating a book component",()=>{
  //    cy.login(admin)
  //    cy.get('[data-test-id="organizations-tab"]').click()
  //    cy.contains("div","TestOrganisation184").click()
  //    cy.contains("div","chapterProcessedBook184").click()

  //   //  removing a book editor
  //    cy.get('[data-test-id="bookTeams"]').click()
  //    cy.get(`[data-test-id="remove-vignesh03"]`).click()
  //    cy.intercept({
  //      method:"POST",
  //      url:"http://localhost:3000/graphql"
  //    }).as("waitForTeam")
  //    cy.get('[data-test-id="save-book-team"]').click()
  //    cy.wait("@waitForTeam")
  //   //

  //   // creating a component
  //   cy.get('[data-test-id="bookUpload"]').click()
  //   cy.get('input[type="file"]').attachFile('pdf-chap.pdf')
  //   cy.get('[data-test-id="book-uplaod"]').click()
  //   cy.contains("div","New Upload").click()
  //   //
  //   // adding an editor to the component
  //   cy.contains('[data-test-id="manage-team-tab"]').click()
  //   cy.get(".select__control ").type(`${generalUser.givenName} {enter}`)
  //   cy.contains("button","Add Member").click()
  //   cy.intercept({
  //     method:"POST",
  //     url:"http://localhost:3000/graphql"
  //   }).as("waitForCompTeam")
  //   cy.get('[data-test-id="save-component-team"]').click()
  //   cy.wait("@waitForCompTeam")
  //   cy.get('[data-test-id="files-tab"]').click()
  //   //  cy.url().then(urlString=>{
  //   //    componentUrl=urlString
  //   //  })
  //   //  cy.log(componentUrl)
  //   //

  //  })
})
