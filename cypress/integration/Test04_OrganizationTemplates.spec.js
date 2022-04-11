/* eslint-disable cypress/no-unnecessary-waiting */

const {
  admin,
  organisation,
  //  completeBook,
  //  chapterProcessedBook,
  workflows,
} = require('../support/credentials')

describe('No templates  ', () => {
  it('Create a new organisation ', () => {
    cy.login(admin)

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('getOrganisations')

    cy.contains('div', 'Organizations').click()
    cy.wait('@getOrganisations')

    cy.addOrganisation(organisation)

    cy.contains(organisation.name).click()
    cy.contains('div', 'Settings').click()
    cy.get(`[${workflows[0].selector}]`).click({ force: true })
    cy.get(`input[${workflows[1].selector}]`).click({ force: true })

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

  it('Check if a new CHAPTER-PROCESSED book has the default chapter-processed template settings', () => {
    cy.login(admin)

    // Go to organisation
    cy.get('.Tabs__TabItemsWrapper-id93yx-2 > :nth-child(2)').click()
    cy.contains(organisation.name).click()

    // Create new book word workflow - individual chapters
    //    cy.createBookWordChapter('Test for Default Template')
    cy.addBook(
      'Test for Default Template',
      workflows[1].name,
      'Individual chapters',
    )

    // Go to book 'Test for Default Template'
    cy.contains('Test for Default Template').click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()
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

  it('Check if a new COMPLETED book has the default template settings for WHOLEBOOK', () => {
    cy.login(admin)

    // Go to organisation
    cy.get('.Tabs__TabItemsWrapper-id93yx-2 > :nth-child(2)').click()
    cy.contains(organisation.name).click()

    // Create new book word workflow - individual chapters??
    // cy.createBookWordChapter('Test for Default Template Wholbook Test')
    cy.addBook(
      'Test for Default Template Wholebook Test',
      workflows[1].name,
      'Complete books and documents',
    )

    // Go to book 'Test for Default Template Wholebook Test'
    cy.contains('Test for Default Template Wholebook Test').click()

    // Check if the settings of the book match with the settings of the default template
    cy.contains('Settings').click()

    // Publishing Settings
    cy.get('input[name="requireApprovalByOrgAdminOrEditor"]').should(
      'have.value',
      'true',
    )

    cy.get('input[name="indexInPubmed"]').should('have.value', 'false')
    cy.get('input[name="indexChaptersInPubmed"]').should('have.value', 'false')

    // Landing Page: Links
    cy.get('input[name="publisherUrl"]').should('be.empty')
    cy.get('input[name="citationSelfUrl"]').should('be.empty')
    cy.get('input[name="specialPublisherLinkUrl"]').should('be.empty')
    cy.get('input[name="specialPublisherLinkText"]').should('be.empty')
    cy.get('input[name="bookLevelLinks"]').should('have.value', 'false')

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

    // Archiving and Updating
    cy.get('input[name="createVersionLink"]').should('have.value', 'false')
  })
})

describe('Check if chapter processed template applies to new chapter processed books', () => {
  it('Create template for CHAPTER PROCESSED book', () => {
    cy.login(admin)

    // Go to organisation
    cy.get('.Tabs__TabItemsWrapper-id93yx-2 > :nth-child(2)').click()
    cy.contains(organisation.name).click()

    // Go to Book Templates of the Organization
    cy.contains('Book Templates').click()

    // Create template for Chapter-processed book
    cy.get('.select__value-container').click()
    cy.get('#react-select-2-option-0 ').click()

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
    cy.get('.BookSettings__ButtonWrapper-sc-1dxgfp5-4 > .sc-kGXeez').click()
    cy.contains('Template successfully saved')

    // Create new book word workflow - individual chapters
    // cy.createBookWordChapter('Test for Chapter-Processed Template')
    cy.get('.Tabs__TabItemsWrapper-id93yx-2 > :nth-child(1)').click()

    cy.addBook(
      'Test for Chapter-Processed Template',
      workflows[1].name,
      'Individual chapters',
    )

    // Check if the settings of the book match with the settings of the template
    cy.contains('Settings').click()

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

  it('Create template for Wholebook', () => {
    cy.login(admin)

    // Go to organisation
    cy.get('.Tabs__TabItemsWrapper-id93yx-2 > :nth-child(2)').click()
    cy.contains(organisation.name).click()

    // Go to Book Templates of the Organization
    cy.contains('Book Templates').click()

    // Create template for Wholebook
    cy.get('.select__value-container').click()
    cy.get('#react-select-2-option-1 ').click()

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
    cy.get('.BookSettings__ButtonWrapper-sc-1dxgfp5-4 > .sc-kGXeez').click()
    cy.contains('Template successfully saved')
    // Create new book pdf workflow - completed book
    // cy.createBookPDFCompleted('Test for Wholebook Template')
    cy.get('.Tabs__TabItemsWrapper-id93yx-2 > :nth-child(1)').click()

    cy.addBook(
      'Test for Wholebook Template',
      workflows[1].name,
      'Complete books and documents',
    )

    // Check if the settings of the book match with the settings of the WHOLEBOOK template
    cy.contains('Settings').click()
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

    /*     // Display Metadata in TOC
    cy.get('input[name="tocContributors"]').should('have.value', 'false')
    cy.get('input[name="tocChapterLevelDates"]').should('have.value', 'false')
    cy.get('input[name="tocSubtitle"]').should('have.value', 'false')
    cy.get('input[name="tocAltTitle"]').should('have.value', 'true') */

    /*     // Landing Page: Table of Contents
    cy.get('input[name="displayHeadingLevel"]').should('have.value', '3')
    cy.get('input[name="tocExpansionLevel"]').should('have.value', '3') */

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
