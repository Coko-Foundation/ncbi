const BookComponentConversion = require('./bookComponentConversion')

class BookComponentXmlConversion extends BookComponentConversion {
  remoteFolderPath = '/convert/xml/out'
}

module.exports = BookComponentXmlConversion
