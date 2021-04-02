const BookComponentConversion = require('./bookComponentConversion')

class BookComponentXmlConversion extends BookComponentConversion {
  remoteFolderPath = '/convert/xml/chapter/out'
}

module.exports = BookComponentXmlConversion
