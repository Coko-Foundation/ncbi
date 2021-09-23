/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const path = require('path')
const ExtractFiles = require('./ExtractFiles')

class PdfConverted extends ExtractFiles {
  // eslint-disable-next-line class-methods-use-this
  get packageSchema() {
    return ['support', 'image', 'supplement', 'pdf', 'convertedFile', 'cover']
  }

  async convertedFile(files) {
    const fileNames = Object.keys(files)

    const filteredFiles = fileNames.filter(
      file => file.match(/^converted\/*/) !== null,
    )

    return await this.fileSave({
      category: 'converted',
      filename: path.parse(filteredFiles[0]).base,
      source: files[filteredFiles[0]],
    })
  }

  async support(files) {
    const fileNames = Object.keys(files)

    const filteredFiles = fileNames.filter(
      file =>
        file.match(/^support\/*/) !== null &&
        file !== 'support/vendor-meta.xml',
    )

    return await Promise.all(
      filteredFiles.map(async file => {
        return await this.fileSave({
          category: 'support',
          filename: path.parse(file).base,
          source: files[file],
        })
      }),
    )
  }

  async cover(files) {
    const fileNames = Object.keys(files)

    const filteredFiles = fileNames.filter(
      file =>
        file.toLowerCase().startsWith('__macosx') !== true &&
        file.match(/^metadata\/*/) !== null &&
        (file.toLowerCase().endsWith('.jpg') ||
          file.toLowerCase().endsWith('.jpeg') ||
          file.toLowerCase().endsWith('.png') ||
          file.toLowerCase().endsWith('.gif') ||
          file.toLowerCase().endsWith('.tif') ||
          file.toLowerCase().endsWith('.tiff')),
    )

    return await Promise.all(
      filteredFiles.map(async file => {
        return await this.fileSave({
          category: 'cover',
          filename: path.parse(file).base,
          source: files[file],
        })
      }),
    )
  }

  async image(files) {
    const fileNames = Object.keys(files)

    const filteredFiles = fileNames.filter(
      file => file.match(/^images\/*/) !== null,
    )

    return await Promise.all(
      filteredFiles.map(async file => {
        return await this.fileSave({
          category: 'image',
          filename: path.parse(file).base,
          source: files[file],
        })
      }),
    )
  }

  async pdf(files) {
    const fileNames = Object.keys(files)

    const filteredFiles = fileNames.filter(
      file => file.match(/^bookshelf-display-pdfs\/*/) !== null,
    )

    return await Promise.all(
      filteredFiles.map(async file => {
        return await this.fileSave({
          category: 'pdf',
          filename: path.parse(file).base,
          source: files[file],
        })
      }),
    )
  }

  async supplement(files) {
    const fileNames = Object.keys(files)

    const filteredFiles = fileNames.filter(
      file => file.match(/^suppl\/*/) !== null,
    )

    return await Promise.all(
      filteredFiles.map(async file => {
        return await this.fileSave({
          category: 'supplement',
          filename: path.parse(file).base,
          source: files[file],
        })
      }),
    )
  }
}

module.exports = PdfConverted
