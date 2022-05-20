import {
  admin,
  chapterProcessedBook,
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

  it('metadata updates', () => {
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

    cy.updateChapterProcessedMetadata(
      true,
      organisation.name,
      chapterProcessedBook.title,
    )
  })

  it('Checking updated metadata', () => {
    cy.checkChapterProcessedMetadata(
      true,
      organisation.name,
      chapterProcessedBook.title,
    )
  })

  it('book settings update', () => {
    cy.updateChapterProcessedSettings(
      true,
      organisation.name,
      chapterProcessedBook.title,
    )
  })

  it('checking if the values are retained', () => {
    cy.checkChapterProcessedSettings(
      true,
      organisation.name,
      chapterProcessedBook.title,
    )
  })

  it('Checking files tab in book manager', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookUpload"]').click()

    cy.get('[type="file"]').attachFile(
      '/wordwf/chapterProcessed/bgd-biotin.docx',
    )

    cy.get('[data-test-id="book-uplaod"]').click()

    cy.contains('div', 'New Upload').click()

    cy.log('Adding files to review tab')

    cy.get('[data-test-id="preview-tab"]').click()
    cy.get('[data-test-id="show-feedback"]').click()
    cy.get('[data-test-id="file-input-feedback"]').attachFile('ack.docx')
    cy.get('[data-test-id="send-feedback"]').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.log('Source')

    cy.get('[data-test-id="upload-source-input"]').attachFile(
      'Type_of_Document_You_Wish_to_Create.docx',
    )

    cy.get(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
      'Filename does not match previous version (bgd-biotin.docx)',
    )

    cy.get('[data-test-id="source-remove-btn"]').click()
    cy.contains('Source').click()

    cy.log('converted')

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      'Type_of_Document_You_Wish_to_Create.docx',
    )

    cy.get(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
    ).scrollIntoView()

    cy.contains(
      '[data-test-id="Type_of_Document_You_Wish_to_Create.docx"]',
      'Filename should be bgd-biotin.xml',
    )

    cy.get('[data-test-id="converted-remove-btn"]').click()

    cy.contains('Converted').click()

    cy.contains('Supplementary').click()
    cy.log('supplementary')
    cy.get('[data-test-id="upload-supplementary-input"]').scrollIntoView()

    cy.get('[data-test-id="upload-supplementary-input"]').attachFile([
      'Type document.docx',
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

    cy.get('[data-test-id="supplementary-remove-btn"]').click()

    cy.contains('Supplementary').click()
    cy.contains('Review').click()
    cy.contains('div', 'ack.docx')
  })

  it('Adding part', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookSettings"]').click()
    cy.get('[data-test-id="group-chapters-into-parts-lock"]').click()
    // cy.get('[name="groupChaptersInParts"]').click({ force: true })

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForSettingUpdate')

    cy.get('[data-test-id="save-book-settings"]').click({ force: true })
    cy.wait('@waitForSettingUpdate')

    cy.get('[data-test-id="addBookPart"]').click()
    cy.get('[data-test-id="title-editor"] div.ProseMirror').type('Part32')
    cy.get('[data-test-id="add-editor"]').click()
    cy.get('[name="metadata.editor[0].surname"]').type('doe')
    cy.get('[name="metadata.editor[0].givenName"]').type('john')
    cy.get('[name="metadata.editor[0].suffix"]').type('1010')

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForEditorUpdate')

    cy.get('[data-test-id="save-book-metadata"]').click()
    cy.wait('@waitForEditorUpdate')
  })

  it('checking if values are retained part data', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.contains('div', 'Part32').click()
    cy.contains('[data-test-id="title-editor"] div.ProseMirror', 'Part32')

    cy.get('[name="metadata.editor[0].surname"]').should('have.value', 'doe')

    cy.get('[name="metadata.editor[0].givenName"]').should('have.value', 'john')

    cy.get('[name="metadata.editor[0].suffix"]').should('have.value', '1010')

    // No contributors added yet
  })

  it('updating parts', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.contains('div', 'Part32').click()

    cy.get('[data-test-id="title-editor"] div.ProseMirror').type(
      `{backspace}{backspace}45`,
    )

    cy.get('[name="metadata.editor[0].surname"]').clear().type('williams')
    cy.get('[name="metadata.editor[0].givenName"]').clear().type('serina')
    cy.get('[name="metadata.editor[0].suffix"]').clear().type('1010')
    cy.get('[data-test-id="save-book-metadata"]').click()
  })

  it('checking updated file and deleting contributors', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.contains('div', 'Part45').click()

    cy.get('[name="metadata.editor[0].surname"]').should(
      'have.value',
      'williams',
    )

    cy.get('[name="metadata.editor[0].givenName"]').should(
      'have.value',
      'serina',
    )

    cy.get('[name="metadata.editor[0].suffix"]').should('have.value', '1010')

    cy.get('[data-test-id="delete-1"]').click()

    cy.contains('No contributors added yet')
    cy.get('[data-test-id="save-book-metadata"]').click()
  })

  it('uploading converted file checking wholebook metadata', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.contains('div', 'New Upload').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      '/wordwf/chapterProcessed/bgd-biotin.xml',
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForUpload1')

    cy.get('[data-test-id="converted-save-btn"]').click()
    cy.wait('@waitForUpload1')

    cy.get('[data-test-id="preview-tab"]').click()
    cy.get('[data-test-id="metadata-tab"]').click()

    cy.get('[name="title"]').should(
      'have.value',
      'Biotin-Thiamine-Responsive Basal Ganglia Disease edit and upload converted file',
    )

    cy.get('[name="subTitle"]').should('have.value', 'Biotene-thiamine')

    cy.get('[name="altTitle"]').should(
      'have.value',
      'Synonyms: Biotin-Responsive Basal Ganglia Disease (BBGD), BTBGD, Thiamine Metabolism Dysfunction Syndrome-2, Thiamine Transporter-2 Deficiency',
    )

    cy.get('[name="label"]').should('have.value', 'biotin-label')
    cy.get('[name="chapterId"]').should('have.value', 'bgd-biotin-NoAbHead')
    // cy.get('[name="bcmsId"]').should('not.be.empty')
    cy.get('[name="language"]').should('have.value', 'en')

    cy.get(
      '[data-test-id="date-of-publication"] input[placeholder="MM"]',
    ).should('have.value', '11')

    cy.get(
      '[data-test-id="date-of-publication"] input[placeholder="DD"]',
    ).should('have.value', '09')

    cy.get(
      '[data-test-id="date-of-publication"] input[placeholder="YYYY"]',
    ).should('have.value', '2020')

    cy.get('[data-test-id="date-created"] input[placeholder="MM"]').should(
      'have.value',
      '11',
    )

    cy.get('[data-test-id="date-created"] input[placeholder="DD"]').should(
      'have.value',
      '21',
    )

    cy.get('[data-test-id="date-created"] input[placeholder="YYYY"]').should(
      'have.value',
      '2013',
    )

    cy.get('[data-test-id="date-updated"] input[placeholder="MM"]').should(
      'have.value',
      '4',
    )

    cy.get('[data-test-id="date-updated"] input[placeholder="DD"]').should(
      'have.value',
      '16',
    )

    cy.get('[data-test-id="date-updated"] input[placeholder="YYYY"]').should(
      'have.value',
      '2020',
    )

    cy.get('[data-test-id="date-revised"] input[placeholder="MM"]').should(
      'have.value',
      '8',
    )

    cy.get('[data-test-id="date-revised"] input[placeholder="DD"]').should(
      'have.value',
      '20',
    )

    cy.get('[data-test-id="date-revised"] input[placeholder="YYYY"]').should(
      'have.value',
      '2020',
    )

    cy.get('[name="authors[0].surname"]').should('have.value', 'Tabarki')
    cy.get('[name="authors[0].givenName"]').should('have.value', 'Brahim')

    cy.get('[name="authors[1].surname"]').should('have.value', 'Al-Hashem')
    cy.get('[name="authors[1].givenName"]').should('have.value', 'Amal')

    cy.get('[name="authors[2].surname"]').should('have.value', 'Alfadhel')
    cy.get('[name="authors[2].givenName"]').should('have.value', 'Majid')
  })

  it('checking if files are uploaded into their sections properly', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.get('[data-test-id="bookUpload"]').click()

    cy.get('[type="file"]').attachFile([
      '/wordwf/chapterProcessed/frontmatterpart.docx',
      '/wordwf/chapterProcessed/glossary.docx',
      '/wordwf/chapterProcessed/bgd-biotin.docx',
    ])

    cy.get('[data-test-id="book-uplaod"]').click()
    cy.get('[data-test-id="extended-icon-minimize"]').click()

    cy.contains('frontmatterpart.docx').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      '/wordwf/chapterProcessed/frontmatterpart.xml',
    )

    cy.get('[data-test-id="converted-save-btn"]').click()
    cy.get('[data-test-id="back-link"]').click()

    cy.contains('bgd-biotin.docx').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      '/wordwf/chapterProcessed/bgd-biotin.xml',
    )

    cy.get('[data-test-id="converted-save-btn"]').click()
    cy.get('[data-test-id="back-link"]').click()

    cy.contains('glossary.docx').click()
    cy.get('[data-test-id="files-tab"]').click()

    cy.get('[data-test-id="upload-converted-input"]').attachFile(
      '/wordwf/chapterProcessed/glossary.xml',
    )

    cy.get('[data-test-id="converted-save-btn"]').click()
    cy.get('[data-test-id="back-link"]').click()

    cy.contains('[data-test-id="frontMatter-section"]', 'frontmatterpart.xml')

    cy.contains('[data-test-id="body-section"]', 'bgd-biotin.xml')
    cy.contains('[data-test-id="backMatter-section"]', 'glossary.xml')
  })

  it('checking versions in supplementary files', () => {
    cy.contains(organisation.name).click()
    cy.contains(chapterProcessedBook.title).click()
    cy.contains('bgd-biotin.xml').click()
    cy.get('[data-test-id="files-tab"]').click()
    cy.contains('div', 'Source').click()
    cy.contains('div', 'Converted').click()
    cy.contains('div', 'Supplementary').click()

    cy.get('[data-test-id="upload-supplementary-input"]').attachFile(
      'wordwf/chapterProcessed/bgd-biotin.docx',
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForUpload1')

    cy.get('[data-test-id="supplementary-save-btn"]').click()
    cy.wait('@waitForUpload1')

    cy.contains('[aria-rowindex="1"] [aria-colindex="3"]', 'V1.1')

    cy.get('[data-test-id="upload-supplementary-input"]').attachFile(
      'wordwf/chapterProcessed/bgd-biotin.docx',
    )

    cy.intercept({
      method: 'POST',
      url: 'http://localhost:3000/graphql',
    }).as('waitForUpload2')

    cy.get('[data-test-id="supplementary-save-btn"]').click()

    cy.wait('@waitForUpload2')

    cy.contains('[aria-rowindex="1"] [aria-colindex="3"]', 'V1.2')
    cy.contains('button', 'Show all versions').click()
    cy.contains('[aria-rowindex="1"] [aria-colindex="3"]', 'V1.2')
    cy.contains('[aria-rowindex="2"] [aria-colindex="3"]', 'V1.1')
    cy.get('[data-test-id="book-comp-delete"]').click()
    cy.contains('Current Version (V2)').click()
    cy.get('[id=react-select-2-option-1]').click()
    cy.get('[data-test-id="confirm"]').click()
    cy.contains('No files available')
  })
})
