const PreviewPackage = require('./previewPackage')
const WordPackage = require('./wordPackage')
const ChapterXmlPackage = require('./ChapterXmlPackage')

class PackageFactory {
  static async create(packageType, fileCollection, options = {}) {
    let packageInstance = {}

    if (packageType === 'wordConversion') {
      packageInstance = new WordPackage(options)
    } else if (packageType === 'preview') {
      packageInstance = new PreviewPackage(options)
    } else if (packageType === 'xmlConversion') {
      packageInstance = new ChapterXmlPackage(options)
    }

    packageInstance.addFiles(await fileCollection)

    return packageInstance
  }
}

module.exports = PackageFactory
