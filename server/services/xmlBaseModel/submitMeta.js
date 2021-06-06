/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')

class SubmitMeta extends XmlBase {
  schema() {
    return {
      bookSubmitId: {
        path: {
          location: `book-submit`,
          type: 'attribute',
          name: `book-submit-id`,
        },
      },
      chapterId: {
        path: {
          location: `book-submit`,
          type: 'attribute',
          name: `chapter-id`,
        },
      },
      workflow: {
        path: {
          location: `book-submit`,
          type: 'attribute',
          name: `workflow`,
        },
      },
      submissionType: {
        path: {
          location: `book-submit`,
          type: 'attribute',
          name: `submission-type`,
        },
      },
    }
  }
}

module.exports = SubmitMeta
