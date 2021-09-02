/* eslint-disable jest/expect-expect */
/* eslint-disable no-console */

const config = require('config')
const DomainTranslation = require('./domainTranslation')

describe('whatever', () => {
  test('something', () => {
    const data = {
      settings: {
        createBookLevelPdf: true,
        toc: {
          tocMaxDepth: '2',
        },
        multiplePublishedVersions: true,
      },
    }

    DomainTranslation.translateBookSettings(data)
  })

  test('create domain update object', () => {
    const chapterProcessedTemplate = config.get(
      'bookSettings.domainTemplates.chapterProcessed',
    )

    const data = {
      template: chapterProcessedTemplate,
      templateType: 'chapterProcessed',
      values: {
        releaseStatus: true,
        openAccessStatus: true,
        referenceListStyle: 'circle',
        publisherUrl: 'http://en.wikipedia.org',
        createChapterLevelPdf: true,
        chapterLevelAffiliationStyle: null,
      },
    }

    const obj = DomainTranslation.createDomainUpdateObjectFromData(data)
    console.log(obj)
  })
})
