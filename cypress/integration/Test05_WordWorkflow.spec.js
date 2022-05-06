import {
  admin,
  chapterProcessedBook,
  completeBook,
  organisation,
  workflows,
} from '../support/credentials'

describe('Testing word workflow', () => {
  beforeEach(() => {
    cy.login(admin)
    cy.get('[data-test-id="organizations-tab"]').click()
  })

  it('creating an organisation with word wokflow', () => {
    cy.addOrganisation(
      organisation,
      workflows[1],
      'name="settings.type.publisher"',
    )
  })

  it('creating a chapter processed book', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      chapterProcessedBook.title,
      workflows[1].name,
      'Individual chapters',
    )
  })

  it('checking bulk uploads', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookUpload"]').click()

    cy.get('input[type="file"]').attachFile([
      'Type document.docx',
      'Type_of_Document_You_Wish_to_Create.docx',
      'Type$doc.docx',
    ])

    cy.get(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
      'The filename is too long. Filenames are limited to 20 characters',
    )

    cy.get('[data-test-id="Type document.docx"]').scrollIntoView()

    cy.contains(
      '[data-test-id="Type document.docx"]',
      'Filenames must not contain spaces',
    )

    cy.get('[data-test-id="Type$doc.docx"]').scrollIntoView()

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )
  })

  it('metadata form validation', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.get('[name="publisherName"]').scrollIntoView()
    cy.contains('div', 'Publisher name is required')
    cy.contains('div', 'Publisher location is required')
    cy.contains('div', 'Publication date type is required')
    cy.get('[data-test-id="ncbi-custom-metadata"]').scrollIntoView()
    cy.contains('div', 'Book source type is required')
  })

  it('metadata updates', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.get(`input[data-test-id="uploadcover"]`).attachFile('img12.png')
    cy.contains('[data-test-id="cover-filename"]', 'img12.png')
    cy.get('[data-test-id="subtitle"] div.ProseMirror').type('booksubtitle')

    cy.get('[data-test-id="alternative_title"] div.ProseMirror').type(
      'alternative title 1',
    )

    cy.get('input[name="issn"]').scrollIntoView()
    cy.get('input[name="edition"]').type('Edition')
    cy.get('input[name="volume"]').type('volume')
    cy.get('input[name="doi"]').type('doi')
    cy.get('input[name="isbn"]').type('isbn12')
    cy.get('input[name="issn"]').type('issn12')
    cy.get('input[name="publisherLocation"]').scrollIntoView()

    cy.get('input[data-test-id="uploadabstractgraphic"]').attachFile(
      'img13.jpg',
    )

    cy.contains('[data-test-id="abstractgraphic-filename"]', 'img13.jpg')
    cy.get('[data-test-id="abstract"] div.ProseMirror').type('abstract')
    cy.get('[name="publisherName"]').type('publisher name')
    cy.get('input[name="publisherLocation"]').type('pub location')

    cy.get('[data-test-id="publication-date-type-select"]').type(
      'Print publication {enter}',
    )

    cy.get('[data-test-id="ncbi-custom-metadata"]').scrollIntoView()
    cy.get('[data-test-id="bookSourceType-select"]').type('Book {enter}')
    cy.get('[data-test-id="extended-icon-crosshair"]').click({ multiple: true })
    cy.get('[data-test-id="license_statement"]').scrollIntoView()

    cy.get('[data-test-id="copyright_statement"] div.ProseMirror').type(
      'all rights reserved',
    )

    cy.get('[data-test-id="license_statement"] div.ProseMirror').type(
      ' licenced',
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForSave')

    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.wait('@waitForSave')
    cy.contains('div', 'Metadata were updated successfully')
  })

  it('Checking updated metadata', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookMetadata"]').click()
    cy.contains('[data-test-id="cover-filename"]', 'img12.png')
    cy.contains('[data-test-id="subtitle"] div.ProseMirror', 'booksubtitle')
    cy.contains('[data-test-id="alternative_title"]', 'alternative title 1')
    cy.get('input[name="issn"]').scrollIntoView()
    cy.get('input[name="edition"]').should('have.value', 'Edition')
    cy.get('input[name="volume"]').should('have.value', 'volume')
    cy.get('input[name="doi"]').should('have.value', 'doi')
    cy.get('input[name="isbn"]').should('have.value', 'isbn12')
    cy.get('input[name="issn"]').should('have.value', 'issn12')
    cy.get('input[name="publisherLocation"]').scrollIntoView()
    cy.contains('[data-test-id="abstractgraphic-filename"]', 'img13.jpg')
    cy.contains('[data-test-id="abstract"] div.ProseMirror', 'abstract')
    cy.get('[name="publisherName"]').should('have.value', 'publisher name')

    cy.get('input[name="publisherLocation"]').should(
      'have.value',
      'pub location',
    )

    cy.contains(
      '[data-test-id="publication-date-type-select"] div.css-1uccc91-singleValue',
      'Print publication',
    )

    cy.get('[data-test-id="ncbi-custom-metadata"]').scrollIntoView()

    cy.contains(
      '[data-test-id="bookSourceType-select"] div.css-1uccc91-singleValue',
      'Book',
    )

    cy.get('[data-test-id="extended-icon-crosshair"]').click({ multiple: true })
    cy.get('[data-test-id="license_statement"]').scrollIntoView()

    cy.contains(
      '[data-test-id="copyright_statement"] div.ProseMirror',
      'all rights reserved',
    )

    cy.contains(
      '[data-test-id="license_statement"] div.ProseMirror',
      'licenced',
    )
  })

  it('book settings update', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookSettings"]').click()
    cy.get('[data-test-id="open-access-status-lock"]').click({ force: true })
    cy.get('[name="openAccessStatus"]').click({ force: true })
    cy.get('[data-test-id="ukpmc-lock"]').click({ force: true })
    cy.get('[data-test-id="ukpmc-lock"]').scrollIntoView({ force: true })
    cy.get('[name="UKPMC"]').click({ force: true })

    cy.get('[data-test-id="support-multiple-published-versions-lock"]').click({
      force: true,
    })

    cy.get('[name="supportMultiplePublishedVersions"]').click({ force: true })
    cy.get('[name="indexInPubmed"]').click({ force: true })
    cy.get('[name="indexChaptersInPubmed"]').click({ force: true })
    cy.get('[name="publisherUrl"]').type('https://www.google.com/')
    cy.get('[name="citationSelfUrl"]').type('https:///wwww.yahoo.com/')
    cy.get('[name="specialPublisherLinkUrl"]').type('https://www.reddit.com/')
    cy.get('[name="specialPublisherLinkText"]').type('special link text')
    cy.get('[name="bookLevelLinks"]').click({ force: true })
    cy.get('[name="bookLevelLinksMarkdown"]').type('https://www.amazon.com')

    cy.get('[data-test-id="create-book-level-pdf-for-download-lock"]').click({
      force: true,
    })

    cy.get('[name="createBookLevelPdf"]').click({ force: true })

    cy.get('[data-test-id="create-chapter-level-pdf-for-download-lock"]').click(
      { force: true },
    )

    cy.get('[data-test-id="group-chapters-into-parts-lock"]').click()
    cy.get('[name="groupChaptersInParts"]').click({ force: true })
    cy.get('[name="tocExpansionLevel"]').scrollIntoView()
    cy.get('[data-test-id="order-chapters-select"]').type(`A > z {enter}`)
    cy.get('[name="displayHeadingLevel"]').type(`{backspace} 2`)
    cy.get('[name="tocExpansionLevel"]').type(`{backspace} 2`)
    cy.get('[name="tocExpansionLevel"]').scrollIntoView()
    cy.get('[name="tocContributors"]').click({ force: true })
    cy.get('[name="tocChapterLevelDates"]').click({ force: true })
    cy.get('[name="tocSubtitle"]').click({ force: true })
    cy.get('[name="tocAltTitle"]').click({ force: true })
    cy.get('[name="footnotesDecimal"]').click({ force: true })
    cy.get('[name="footnotesDecimal"]').scrollIntoView()
    cy.get('[data-test-id="question-answer-style-select"]').type(`FAQ {enter}`)

    cy.get('[data-test-id="display-objects-location-select"]').type(
      `In place {enter}`,
    )

    cy.get('[data-test-id="chapter-level-affiliation-select"]').type(
      `By contrib {enter}`,
    )

    cy.get('[data-test-id="book-level-affiliation-select"]').type(
      `By contrib {enter}`,
    )

    cy.get('[data-test-id="citiation-select"]').type(`Numbered square {enter}`)
    cy.get('[data-test-id="book-level-affiliation-select"]').scrollIntoView()
    cy.get('[data-test-id="reference-list-select"]').type(`Circle {enter}`)
    cy.get('[data-test-id="xref-anchor-select"]').type(`Superscripted {enter}`)

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForSettings')

    cy.get('[data-test-id="save-book-settings"]').click()
    cy.wait('@waitForSettings')
  })

  it('checking if the values are retained', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookSettings"]').click()
    cy.get('[name="openAccessStatus"]').should('have.value', 'false')
    cy.get('[data-test-id="ukpmc-lock"]').scrollIntoView()
    cy.get('[name="UKPMC"]').should('have.value', 'true')

    cy.get('[name="supportMultiplePublishedVersions"]').should(
      'have.value',
      'true',
    )

    cy.get('[name="indexInPubmed"]').should('have.value', 'true')
    cy.get('[name="indexChaptersInPubmed"]').should('have.value', 'true')

    cy.get('[name="publisherUrl"]').should(
      'have.value',
      'https://www.google.com/',
    )

    cy.get('[name="citationSelfUrl"]').should(
      'have.value',
      'https:///wwww.yahoo.com/',
    )

    cy.get('[name="specialPublisherLinkUrl"]').should(
      'have.value',
      'https://www.reddit.com/',
    )

    cy.get('[name="specialPublisherLinkText"]').should(
      'have.value',
      'special link text',
    )

    cy.get('[name="bookLevelLinks"]').should('have.value', 'true')

    cy.get('[name="bookLevelLinksMarkdown"]').should(
      'have.value',
      'https://www.amazon.com',
    )

    cy.get('[name="createBookLevelPdf"]').should('have.value', 'true')
    cy.get('[name="groupChaptersInParts"]').should('have.value', 'true')
    cy.get('[name="tocExpansionLevel"]').scrollIntoView()

    cy.contains(
      '[data-test-id="order-chapters-select"] div.css-1uccc91-singleValue',
      `A > Z`,
    )

    cy.get('[name="displayHeadingLevel"]').should('have.value', `2`)
    cy.get('[name="tocExpansionLevel"]').should('have.value', `2`)
    cy.get('[name="tocExpansionLevel"]').scrollIntoView()
    cy.get('[name="tocContributors"]').should('have.value', 'false')
    cy.get('[name="tocChapterLevelDates"]').should('have.value', 'false')
    cy.get('[name="tocSubtitle"]').should('have.value', 'false')
    cy.get('[name="tocAltTitle"]').should('have.value', 'true')
    cy.get('[name="footnotesDecimal"]').should('have.value', 'true')
    cy.get('[name="footnotesDecimal"]').scrollIntoView()

    cy.contains(
      '[data-test-id="question-answer-style-select"] div.css-1uccc91-singleValue',
      `FAQ`,
    )

    cy.contains(
      '[data-test-id="display-objects-location-select"] div.css-1uccc91-singleValue',
      `In place`,
    )

    cy.contains(
      '[data-test-id="chapter-level-affiliation-select"] div.css-1uccc91-singleValue',
      `By contrib`,
    )

    cy.contains(
      '[data-test-id="book-level-affiliation-select"] div.css-1uccc91-singleValue',
      `By contrib`,
    )

    cy.contains(
      '[data-test-id="citiation-select"] div.css-1uccc91-singleValue',
      `Numbered square`,
    )

    cy.get(
      '[data-test-id="book-level-affiliation-select"] div.css-1uccc91-singleValue',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="reference-list-select"] div.css-1uccc91-singleValue',
      `Circle`,
    )

    cy.contains(
      '[data-test-id="xref-anchor-select"] div.css-1uccc91-singleValue',
      `Superscripted`,
    )
  })

  it('checking files tab of books manager- Source files validation', () => {
    cy.contains(organisation.name).click()

    cy.addBook(
      completeBook.title,
      workflows[1].name,
      'Complete books and documents',
    )

    cy.contains(completeBook.title).click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-source-input"]').attachFile([
      'Type document.docx',
      'Type_of_Document_You_Wish_to_Create.docx',
      'Type$doc.docx',
    ])

    cy.get(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
      'Filename should be toc.doc or toc.docx',
    )

    cy.get('[data-test-id="Type document.docx"]').scrollIntoView()

    cy.contains(
      '[data-test-id="Type document.docx"]',
      'Filenames must not contain spaces',
    )

    cy.get('[data-test-id="Type$doc.docx"]').scrollIntoView()

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )
  })

  it('checking files tab of books manager- supplementary files validation', () => {
    cy.contains(organisation.name).click()
    cy.contains(completeBook.title).click()
    cy.get('[data-test-id="files-tab"]').click()
    cy.contains('Supplementary').click()
    cy.get('[data-test-id="upload-supplementary-input"]').scrollIntoView()

    cy.get('[data-test-id="upload-supplementary-input"]').attachFile([
      'Type document.docx',
      'Type_of_Document_You_Wish_to_Create.docx',
      'Type$doc.docx',
    ])

    cy.contains(
      '[data-test-id="Type document.docx"]',
      'Filenames must not contain spaces',
    )

    cy.contains(
      '[data-test-id="Type$doc.docx"]',
      'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
    )
  })
})
