/* eslint-disable jest/no-commented-out-tests */
const {
  admin,
  organisation,
  workflows,
  collection,
} = require('../support/credentials')

describe('There are no custom templates', () => {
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

  it('Creating a new organisation ', () => {
    cy.addOrganisation(organisation)
  })

  it('Updating organisation settings', () => {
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

  it('Create an collection', () => {
    cy.contains(organisation.name).click()

    cy.addCollection(
      collection.title,
      collection.publisher,
      collection.location,
    )
  })

  it('Checking that a Chapter-Processed book has the default settings when there are no templates yet', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    // Greate a chapter-processed book in the collection
    cy.addBook(
      'Test for chapter-processed default settings book',
      'Word',
      'Individual chapters',
      collection.title,
    )

    cy.contains('Test for chapter-processed default settings book').click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()
    cy.contains(collection.title)
    // Publishing Settings
    cy.get('input[name="indexInPubmed"]').should('have.value', 'false')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'false')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should('be.empty')
    cy.get('input[name="citationSelfUrl"]').should('be.empty')
    cy.get('input[name="specialPublisherLinkUrl"]').should('be.empty')
    cy.get('input[name="specialPublisherLinkText"]').should('be.empty')
    cy.get('input[name="bookLevelLinks"]').should('have.value', 'false')
    // Landing Page: Table of Contents
    cy.get('input[name="orderChaptersBy"]').should('have.value', 'manual')
    cy.get('input[name="displayHeadingLevel"]').should('have.value', '4')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '4')
    // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'true')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'true')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'true')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'false')

    // Display Content
    cy.get('input[name="footnotesDecimal"]').should('have.value', 'false')
    cy.get('input[name="questionAnswerStyle"]').should('have.value', 'normal')

    cy.get('input[name="displayObjectsLocation"]').should(
      'have.value',
      'at-xref',
    )

    // Display Metadata
    cy.get('input[name="chapterLevelAffiliationStyle"]').should(
      'have.value',
      'at-end',
    )

    cy.get('input[name="bookLevelAffiliationStyle"]').should(
      'have.value',
      'at-end',
    )

    // Display Reference Citation
    cy.get('input[name="citationType"]').should(
      'have.value',
      'numberedParentheses',
    )

    cy.get('input[name="referenceListStyle"]').should('have.value', 'decimal')
    cy.get('input[name="xrefAnchorStyle"]').should('have.value', 'default')
  })

  it('Checking that a Complete book has the default settings when there are no templates yet', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    // Greate a complete book in the collection
    cy.addBook(
      'Test for wholebook default settings',
      'XML',
      'Complete books and documents',
      collection.title,
    )

    cy.contains('Test for wholebook default settings').click()

    // Check if the settings of the wholebook match with the settings of the default template
    cy.contains('Settings').click()
    cy.contains(collection.title)
    // Publishing Settings
    cy.get('input[name="indexInPubmed"]').should('have.value', 'false')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'false')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should('be.empty')
    cy.get('input[name="citationSelfUrl"]').should('be.empty')
    cy.get('input[name="specialPublisherLinkUrl"]').should('be.empty')
    cy.get('input[name="specialPublisherLinkText"]').should('be.empty')
    cy.get('input[name="bookLevelLinks"]').should('have.value', 'false')
    // Landing Page: Table of Contents
    cy.get('input[name="displayHeadingLevel"]').should('have.value', '4')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '4')
    // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'true')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'true')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'true')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'false')

    // Display Content
    cy.get('input[name="footnotesDecimal"]').should('have.value', 'false')
    cy.get('input[name="questionAnswerStyle"]').should('have.value', 'normal')

    cy.get('input[name="displayObjectsLocation"]').should(
      'have.value',
      'at-xref',
    )

    // Display Metadata
    cy.get('input[name="chapterLevelAffiliationStyle"]').should(
      'have.value',
      'at-end',
    )

    cy.get('input[name="bookLevelAffiliationStyle"]').should(
      'have.value',
      'at-end',
    )

    // Display Reference Citation
    cy.get('input[name="referenceListStyle"]').should('have.value', 'decimal')
    cy.get('input[name="xrefAnchorStyle"]').should('have.value', 'default')
  })
})

describe('Checking when there are custom collection templates', () => {
  beforeEach(() => {
    cy.login(admin)

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('getOrganisations')

    cy.get('[data-test-id="organizations-tab"]').click()
    cy.wait('@getOrganisations')
  })

  it('Create a new Chapter-processed Collection Template', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    cy.contains(collection.title).click()
    cy.contains('Settings').click()

    cy.get(
      'div[data-test-id="collection-members\' settings templates-tab"]',
    ).click()

    // Create template for Chapter-processed book
    cy.contains('Choose a type of template')
      .click()
      .type('Chapter-processed{Enter}')

    cy.get('input[name="indexInPubmed"]').click({ force: true })
    cy.get('input[name="indexChaptersInPubmed"]').click({ force: true })
    cy.get('input[name="publisherUrl"]').type('Cypress Test Publisher URL')

    cy.get('input[name="citationSelfUrl"]').type(
      'Cypress Test Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').type(
      'Cypress Test Special Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').type(
      'Cypress Test Special Publisher Link Text',
    )

    cy.get(
      ':nth-child(3) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    ).type('A > Z{enter}')

    cy.get('div[max="4"] > input').clear().type('3')
    cy.get('div[max="5"] > input').clear().type('3')

    cy.get('input[name="tocContributors"]').click({ force: true })
    cy.get('input[name="tocChapterLevelDates"]').click({ force: true })
    cy.get('input[name="tocSubtitle"]').click({ force: true })
    cy.get('input[name="tocAltTitle"]').click({ force: true })

    // Display Content
    cy.get('input[name="footnotesDecimal"]').click({ force: true })

    cy.get(
      ':nth-child(4) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('FAQ{enter}')

    cy.get(
      ':nth-child(4) > :nth-child(4) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('In place{enter}')

    cy.get(
      ':nth-child(5) > :nth-child(2) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('By contrib{enter}')

    cy.get(
      ':nth-child(5) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('By contrib{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(2) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('Harvard{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('None{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(4) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('Superscripted{enter}')

    // Save changes
    cy.get('button[data-test-id="save-collection-settings"]').click()

    cy.contains("Collection members' template successfully saved", {
      timeout: 10000,
    })
  })

  it("Checking that a new Chapter-Processed book has the collection members' template settings", () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    // Greate a chapter-processed book in the collection
    cy.addBook(
      'Test for chapter-processed template',
      'Word',
      'Individual chapters',
      collection.title,
    )

    cy.contains('Test for chapter-processed template').click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()
    cy.contains(collection.title)
    // Publishing Settings
    cy.get('input[name="indexInPubmed"]').should('have.value', 'true')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'true')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should(
      'have.value',
      'Cypress Test Publisher URL',
    )

    cy.get('input[name="citationSelfUrl"]').should(
      'have.value',
      'Cypress Test Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').should(
      'have.value',
      'Cypress Test Special Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').should(
      'have.value',
      'Cypress Test Special Publisher Link Text',
    )

    // Landing Page: Table of Contents
    cy.get('input[name="orderChaptersBy"]').should('have.value', 'title')
    cy.get('input[name="displayHeadingLevel"]').should('have.value', '3')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '3')
    // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'false')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'false')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'false')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'true')

    // Display Content
    cy.get('input[name="footnotesDecimal"]').should('have.value', 'true')
    cy.get('input[name="questionAnswerStyle"]').should('have.value', 'faq')

    cy.get('input[name="displayObjectsLocation"]').should(
      'have.value',
      'in-place',
    )

    // Display Metadata
    cy.get('input[name="chapterLevelAffiliationStyle"]').should(
      'have.value',
      'by-contrib',
    )

    cy.get('input[name="bookLevelAffiliationStyle"]').should(
      'have.value',
      'by-contrib',
    )

    // Display Reference Citation
    cy.get('input[name="citationType"]').should('have.value', 'harvard')

    cy.get('input[name="referenceListStyle"]').should('have.value', 'none')

    cy.get('input[name="xrefAnchorStyle"]').should(
      'have.value',
      'superscripted',
    )
  })

  it('Create a new Wholebook Collection Template', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    cy.contains(collection.title).click()
    cy.contains('Settings').click()

    cy.get(
      'div[data-test-id="collection-members\' settings templates-tab"]',
    ).click()

    // Create template for Chapter-processed book
    cy.contains('Choose a type of template').click().type('Whole book{Enter}')

    cy.get('input[name="indexInPubmed"]').click({ force: true })
    cy.get('input[name="indexChaptersInPubmed"]').click({ force: true })
    cy.get('input[name="publisherUrl"]').type('Cypress Test Publisher URL')

    cy.get('input[name="citationSelfUrl"]').type(
      'Cypress Test Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').type(
      'Cypress Test Special Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').type(
      'Cypress Test Special Publisher Link Text',
    )

    cy.get('div[max="4"] > input').clear().type('3')
    cy.get('div[max="5"] > input').clear().type('3')

    cy.get('input[name="tocContributors"]').click({ force: true })
    cy.get('input[name="tocChapterLevelDates"]').click({ force: true })
    cy.get('input[name="tocSubtitle"]').click({ force: true })
    cy.get('input[name="tocAltTitle"]').click({ force: true })

    // Display Content
    cy.get('input[name="footnotesDecimal"]').click({ force: true })

    cy.get(
      ':nth-child(4) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('FAQ{enter}')

    cy.get(
      ':nth-child(4) > :nth-child(4) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('In place{enter}')

    cy.get(
      ':nth-child(5) > :nth-child(2) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('By contrib{enter}')

    cy.get(
      ':nth-child(5) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('By contrib{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(2) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('None{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('Superscripted{enter}')

    // Save changes for the Wholebook Template
    cy.get('button[data-test-id="save-collection-settings"]').click()

    cy.contains("Collection members' template successfully saved", {
      timeout: 10000,
    })
  })

  it("Checking that a new wholebook has the collection members' template settings", () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    // Greate a complete book in the collection
    cy.addBook(
      'Test for wholebook custom template',
      'XML',
      'Complete books and documents',
      collection.title,
    )

    cy.contains('Test for wholebook custom template').click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()
    cy.contains(collection.title)
    // Publishing Settings
    cy.get('input[name="indexInPubmed"]').should('have.value', 'true')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'true')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should(
      'have.value',
      'Cypress Test Publisher URL',
    )

    cy.get('input[name="citationSelfUrl"]').should(
      'have.value',
      'Cypress Test Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').should(
      'have.value',
      'Cypress Test Special Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').should(
      'have.value',
      'Cypress Test Special Publisher Link Text',
    )

    // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'false')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'false')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'false')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'true')

    // Landing Page: Table of Contents
    cy.get('input[name="displayHeadingLevel"]').should('have.value', '3')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '3')

    // Display Content
    cy.get('input[name="footnotesDecimal"]').should('have.value', 'true')
    cy.get('input[name="questionAnswerStyle"]').should('have.value', 'faq')

    cy.get('input[name="displayObjectsLocation"]').should(
      'have.value',
      'in-place',
    )

    // Display Metadata
    cy.get('input[name="chapterLevelAffiliationStyle"]').should(
      'have.value',
      'by-contrib',
    )

    cy.get('input[name="bookLevelAffiliationStyle"]').should(
      'have.value',
      'by-contrib',
    )

    // Display Reference Citation
    cy.get('input[name="referenceListStyle"]').should('have.value', 'none')

    cy.get('input[name="xrefAnchorStyle"]').should(
      'have.value',
      'superscripted',
    )
  })
})

describe('Checking when there are custom organisation templates and custom collection templates', () => {
  beforeEach(() => {
    cy.login(admin)

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('getOrganisations')

    cy.get('[data-test-id="organizations-tab"]').click()
    cy.wait('@getOrganisations')
  })

  it('Create a new Chapter-processed ORGANISATION Template', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    cy.get("div[data-test-id='book-templates-tab']").click()

    // Create template for Chapter-processed book
    cy.get('.select__value-container').click().type('Chapter-processed{Enter}')

    cy.get('input[name="publisherUrl"]').type(
      'Test Organisation Template Publisher URL',
    )

    cy.get('input[name="citationSelfUrl"]').type(
      'Test Organisation Template Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').type(
      'Test Organisation Template Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').type(
      'Test Organisation Template Special Publisher Link Text',
    )

    cy.get(
      ':nth-child(3) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    ).type('Chapter{enter}')

    cy.get('div[max="4"] > input').clear().type('1')
    cy.get('div[max="5"] > input').clear().type('1')

    // Display Content
    cy.get(
      ':nth-child(4) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('FAQ with TOC{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(2) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('Numbered square{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('Lower alpha{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(4) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('Autodetect{enter}')

    // Save changes
    cy.get('button[type="submit"]').click()

    cy.contains('Template successfully saved', {
      timeout: 10000,
    })
  })

  it('Checking that a new Chapter-Processed book out of the collection members matches with settings of the ORG templates', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    // Greate a chapter-processed book out of collection
    cy.addBook(
      'Test for ORG chapter-processed template',
      'Word',
      'Individual chapters',
    )

    cy.contains('Test for ORG chapter-processed template').click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()

    cy.get(
      'div[class="select__indicator select__clear-indicator css-tlfecz-indicatorContainer"]',
    ).click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()

    // Publishing Settings
    cy.get('input[name="indexInPubmed"]').should('have.value', 'false')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'false')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should(
      'have.value',
      'Test Organisation Template Publisher URL',
    )

    cy.get('input[name="citationSelfUrl"]').should(
      'have.value',
      'Test Organisation Template Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').should(
      'have.value',
      'Test Organisation Template Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').should(
      'have.value',
      'Test Organisation Template Special Publisher Link Text',
    )

    cy.get('input[name="bookLevelLinks"]').should('have.value', 'false')

    // Landing Page: Table of Contents
    cy.get('input[name="orderChaptersBy"]').should('have.value', 'number')

    cy.get('input[name="displayHeadingLevel"]').should('have.value', '1')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '1')
    // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'true')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'true')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'true')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'false')

    // Display Content
    cy.get('input[name="footnotesDecimal"]').should('have.value', 'false')

    cy.get('input[name="questionAnswerStyle"]').should(
      'have.value',
      'faq-with-toc',
    )

    cy.get('input[name="displayObjectsLocation"]').should(
      'have.value',
      'at-xref',
    )

    // Display Metadata
    cy.get('input[name="chapterLevelAffiliationStyle"]').should(
      'have.value',
      'at-end',
    )

    cy.get('input[name="bookLevelAffiliationStyle"]').should(
      'have.value',
      'at-end',
    )

    // Display Reference Citation
    cy.get('input[name="citationType"]').should('have.value', 'numberedSquare')

    cy.get('input[name="referenceListStyle"]').should(
      'have.value',
      'lower-alpha',
    )

    cy.get('input[name="xrefAnchorStyle"]').should('have.value', 'autodetect')
  })

  it("Checking that a new Chapter-Processed book inside the collection matches the settings of the collection members' template settings", () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    // Greate a chapter-processed book in the collection
    cy.addBook(
      'Test chapter-processed book belonging to the collection',
      'Word',
      'Individual chapters',
    )

    cy.contains(
      'Test chapter-processed book belonging to the collection',
    ).click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()
    cy.contains(collection.title)
    // Publishing Settings
    cy.get('input[name="indexInPubmed"]').should('have.value', 'true')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'true')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should(
      'have.value',
      'Cypress Test Publisher URL',
    )

    cy.get('input[name="citationSelfUrl"]').should(
      'have.value',
      'Cypress Test Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').should(
      'have.value',
      'Cypress Test Special Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').should(
      'have.value',
      'Cypress Test Special Publisher Link Text',
    )

    // Landing Page: Table of Contents
    cy.get('input[name="orderChaptersBy"]').should('have.value', 'title')
    cy.get('input[name="displayHeadingLevel"]').should('have.value', '3')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '3')
    // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'false')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'false')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'false')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'true')

    // Display Content
    cy.get('input[name="footnotesDecimal"]').should('have.value', 'true')
    cy.get('input[name="questionAnswerStyle"]').should('have.value', 'faq')

    cy.get('input[name="displayObjectsLocation"]').should(
      'have.value',
      'in-place',
    )

    // Display Metadata
    cy.get('input[name="chapterLevelAffiliationStyle"]').should(
      'have.value',
      'by-contrib',
    )

    cy.get('input[name="bookLevelAffiliationStyle"]').should(
      'have.value',
      'by-contrib',
    )

    // Display Reference Citation
    cy.get('input[name="citationType"]').should('have.value', 'harvard')

    cy.get('input[name="referenceListStyle"]').should('have.value', 'none')

    cy.get('input[name="xrefAnchorStyle"]').should(
      'have.value',
      'superscripted',
    )
  })
})

describe('Complete books - Checking when there are custom organisation templates and custom collection templates ', () => {
  beforeEach(() => {
    cy.login(admin)

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('getOrganisations')

    cy.get('[data-test-id="organizations-tab"]').click()
    cy.wait('@getOrganisations')
  })

  it('Create a new whole book ORGANISATION Template', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    cy.get("div[data-test-id='book-templates-tab']").click()

    // Create template for Chapter-processed book
    cy.get('.select__value-container').click().type('Whole book{Enter}')

    cy.get('input[name="publisherUrl"]').type(
      'Test Organisation Wholebook Template Publisher URL',
    )

    cy.get('input[name="citationSelfUrl"]').type(
      'Test Organisation Wholebook Template Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').type(
      'Test Organisation Wholebook Template Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').type(
      'Test Organisation Wholebook Template Special Publisher Link Text',
    )

    cy.get('div[max="4"] > input').clear().type('2')
    cy.get('div[max="5"] > input').clear().type('4')

    // Display Content
    cy.get(
      ':nth-child(4) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('FAQ with TOC{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(2) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('Lower roman{enter}')

    cy.get(
      ':nth-child(6) > :nth-child(3) > .Select__Wrapper-figd2c-0 > .Select__SelectWrapper-figd2c-1 > .css-2b097c-container > .select__control > .select__value-container',
    )
      .click({ force: true })
      .type('Blue triangle{enter}')

    // Save changes
    cy.get('button[type="submit"]').click()

    cy.contains('Template successfully saved', {
      timeout: 10000,
    })
  })

  it('Checking that a new Complete book out of the collection members matches with settings of the ORG templates', () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    // Greate a complete book out of collection
    cy.addBook(
      'Test for ORG wholebook template',
      'XML',
      'Complete books and documents',
    )

    cy.contains('Test for ORG wholebook template').click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()

    // Publishing Settings
    cy.get('input[name="indexInPubmed"]').should('have.value', 'false')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'false')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should(
      'have.value',
      'Test Organisation Wholebook Template Publisher URL',
    )

    cy.get('input[name="citationSelfUrl"]').should(
      'have.value',
      'Test Organisation Wholebook Template Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').should(
      'have.value',
      'Test Organisation Wholebook Template Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').should(
      'have.value',
      'Test Organisation Wholebook Template Special Publisher Link Text',
    )

    cy.get('input[name="bookLevelLinks"]').should('have.value', 'false')

    // Landing Page: Table of Contents
    cy.get('input[name="displayHeadingLevel"]').should('have.value', '2')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '4')
    // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'true')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'true')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'true')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'false')

    // Display Content
    cy.get('input[name="footnotesDecimal"]').should('have.value', 'false')

    cy.get('input[name="questionAnswerStyle"]').should(
      'have.value',
      'faq-with-toc',
    )

    cy.get('input[name="displayObjectsLocation"]').should(
      'have.value',
      'at-xref',
    )

    // Display Metadata
    cy.get('input[name="chapterLevelAffiliationStyle"]').should(
      'have.value',
      'at-end',
    )

    cy.get('input[name="bookLevelAffiliationStyle"]').should(
      'have.value',
      'at-end',
    )

    // Display Reference Citation
    cy.get('input[name="referenceListStyle"]').should(
      'have.value',
      'lower-roman',
    )

    cy.get('input[name="xrefAnchorStyle"]').should(
      'have.value',
      'blue-triangle',
    )
  })

  it("Checking that a new Complete book inside the collection matches the settings of the collection members' template settings", () => {
    cy.contains(organisation.name).click()

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForbooks')

    // Greate a complete book in the collection
    cy.addBook(
      'Test Wholebook belonging to the collection',
      'Word',
      'Complete books and documents',
    )

    cy.contains('Test Wholebook belonging to the collection').click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()
    cy.contains(collection.title)
    // Publishing Settings
    cy.get('input[name="indexInPubmed"]').should('have.value', 'true')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'true')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should(
      'have.value',
      'Cypress Test Publisher URL',
    )

    cy.get('input[name="citationSelfUrl"]').should(
      'have.value',
      'Cypress Test Citation Self URL',
    )

    cy.get('input[name="specialPublisherLinkUrl"]').should(
      'have.value',
      'Cypress Test Special Publisher Link URL',
    )

    cy.get('input[name="specialPublisherLinkText"]').should(
      'have.value',
      'Cypress Test Special Publisher Link Text',
    )

    // Landing Page: Table of Contents
    cy.get('input[name="displayHeadingLevel"]').should('have.value', '3')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '3')
    // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'false')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'false')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'false')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'true')

    // Display Content
    cy.get('input[name="footnotesDecimal"]').should('have.value', 'true')
    cy.get('input[name="questionAnswerStyle"]').should('have.value', 'faq')

    cy.get('input[name="displayObjectsLocation"]').should(
      'have.value',
      'in-place',
    )

    // Display Metadata
    cy.get('input[name="chapterLevelAffiliationStyle"]').should(
      'have.value',
      'by-contrib',
    )

    cy.get('input[name="bookLevelAffiliationStyle"]').should(
      'have.value',
      'by-contrib',
    )

    // Display Reference Citation
    cy.get('input[name="citationType"]').should('have.value', 'harvard')

    cy.get('input[name="referenceListStyle"]').should('have.value', 'none')

    cy.get('input[name="xrefAnchorStyle"]').should(
      'have.value',
      'superscripted',
    )
  })
})
