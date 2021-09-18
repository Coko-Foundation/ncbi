const BookComponentConversion = require('./bookComponentConversion')

class PdfConversion extends BookComponentConversion {
  remoteFolderPath = '/submit'
}

module.exports = PdfConversion
