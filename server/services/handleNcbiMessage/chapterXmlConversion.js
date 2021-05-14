const BookComponentConversion = require('./bookComponentConversion')

class ChapterXmlConversion extends BookComponentConversion {
  remoteFolderPath = '/convert/xml/chapter/out'
}

module.exports = ChapterXmlConversion
