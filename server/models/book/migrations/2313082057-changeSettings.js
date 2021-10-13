const { useTransaction } = require('@coko/server')
const { isNumber } = require('lodash')

// const domainTranslationPath = require.resolve(
//   '../server/services/domainTranslation/domainTranslation',
// )

// console.log('hey', DomainTranslation.getAttributeValueIdByValue())

// Paths are relative to the generated migrations folder
/* eslint-disable import/no-unresolved */
const Book = require('../server/models/book/book')
const DomainTranslation = require('../server/services/domainTranslation/domainTranslation')
/* eslint-enable import/no-unresolved */

exports.up = async knex => {
  try {
    return useTransaction(async trx => {
      const books = await Book.query(trx)

      return Promise.all(
        books.map(book => {
          // console.log(book)
          const { settings } = book
          if (!settings) return null
          const patchData = { ...settings }

          /**
           * citationType:
           * We used to store the value id as an int.
           * Now we store the value itself as a string.
           */

          if (settings.citationType) {
            const citationTypeValueId = settings.citationType

            if (isNumber(citationTypeValueId)) {
              const citationTypeValue = DomainTranslation.getAttributeValueIdByValue(
                citationTypeValueId,
              )

              patchData.citationType = citationTypeValue
            }
          }

          /**
           * createPdf:
           * We used to have a value called 'create-pdf'.
           * This is now converted to camelCase.
           * We also used to have a value called `eachChapter` that captured
           * the exact same concept, so these two are now merged.
           */

          if (settings['create-pdf']) {
            patchData.createPdf = settings['create-pdf']
            delete patchData['create-pdf']
          }

          if (settings.eachChapter) {
            // in case both values were set, let eachChapter override create-pdf
            patchData.createPdf = settings.eachChapter
            delete patchData.eachChapter
          }

          /**
           * createWholebookPdf:
           * We used to have a value called 'create-wholebook-pdf'.
           * This is now converted to camelCase.
           * We also used to have a value called `wholebook` that captured
           * the exact same concept, so these two are now merged.
           */

          if (settings['create-wholebook-pdf']) {
            patchData.createWholebookPdf = settings['create-wholebook-pdf']
            delete patchData['create-wholebook-pdf']
          }

          if (settings.wholeBook) {
            // in case both values were set, let wholebook override create-wholebook-pdf
            patchData.createWholebookPdf = settings.wholeBook
            delete patchData.wholeBook
          }

          /**
           * alternate-versions-pdf & alternate-versions-pdf-book:
           * Convert to camelcase.
           */

          if (settings['alternate-versions-pdf']) {
            patchData.alternateVersionsPdf = settings['alternate-versions-pdf']

            delete patchData['alternate-versions-pdf']
          }

          if (settings['alternate-versions-pdf-book']) {
            patchData.alternateVersionsPdfBook =
              settings['alternate-versions-pdf-book']

            delete patchData['alternate-versions-pdf-book']
          }

          /**
           * multiplePublishedVersions:
           * We used to have a field called "issue-versions", but also had
           * a "mutliplePublishedVersions" field (only set in the defaults in the model).
           * Merge "issue-versions" into "multiplePublishedVersions".
           */

          if (settings['issue-versions']) {
            patchData.multiplePublishedVersions = settings['issue-versions']
            delete patchData['issue-versions']
          }

          // settings group_chapters_in_parts & add_body_to_parts should be under toc
          /**
           * group_chapters_in_parts & add_body_to_parts:
           * There were duplicate settings for these two, both at the settings
           * top level, and within the "toc" object.
           * Only keep the settings under "toc".
           * If both are set in incoming data, the top level ones will override
           * the ones under "toc".
           */

          if (settings.group_chapters_in_parts) {
            patchData.toc.group_chapters_in_parts =
              settings.group_chapters_in_parts

            delete patchData.group_chapters_in_parts
          }

          if (settings.add_body_to_parts) {
            patchData.toc.add_body_to_parts = settings.add_body_to_parts
            delete patchData.add_body_to_parts
          }

          // console.log('settings', settings)
          // console.log('patchData', patchData)

          // throw 'jflkdsjlfjkdsjf'

          /**
           * Patch the settings
           */

          return book.$query(trx).patch({
            settings: patchData,
          })
        }),
      )
    })
  } catch (error) {
    throw new Error(error)
  }
}
