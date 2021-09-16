const BookComponentConversion = require('./bookComponentConversion')

class ChapterPdfConversion extends BookComponentConversion {
  remoteFolderPath = '/submit'
  constructor(props) {
    super(props)

    Object.setPrototypeOf(this, ChapterPdfConversion.prototype)
  }
}

module.exports = ChapterPdfConversion
