/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const ExtractFiles = require('./ExtractFiles')

class Submitted extends ExtractFiles {
  // eslint-disable-next-line class-methods-use-this
  get packageSchema() {
    return ['source', 'support', 'image', 'supplement', 'pdf']
  }

  async source(files) {
    const fileNames = Object.keys(files)

    const fname = fileNames.find(file => file.includes('manifest.txt'))

    const lines = files[fname]
      .toString()
      .split(this.getLineBreakChar(files[fname].toString()))

    let fileToSave = {}

    // eslint-disable-next-line no-restricted-syntax
    for (const line of lines) {
      const category = line.split('\t')[0]
      const filename = line.split('\t')[1]

      if (category === 'chapter' || category === 'book') {
        const source = files[filename]
        delete files[filename]

        fileToSave = {
          category: 'source',
          filename,
          source,
        }
      }
    }

    return await this.fileSave(fileToSave)
  }

  async pdf(files) {
    const fileNames = Object.keys(files)

    const fname = fileNames.find(file => file.includes('manifest.txt'))

    const lines = files[fname]
      .toString()
      .split(this.getLineBreakChar(files[fname].toString()))

    const fileToSave = []

    // eslint-disable-next-line no-restricted-syntax
    for (const line of lines) {
      const category = line.split('\t')[0]
      const filename = line.split('\t')[1]

      if (category === 'chapter_pdf' || category === 'book_pdf') {
        const source = files[filename]
        delete files[filename]

        fileToSave.push({
          category: 'pdf',
          filename,
          source,
        })
      }
    }

    return await Promise.all(
      fileToSave.map(async filename => await this.fileSave(filename)),
    )
  }

  async supplement(files) {
    const fileNames = Object.keys(files)

    const fname = fileNames.find(file => file.includes('manifest.txt'))

    const lines = files[fname]
      .toString()
      .split(this.getLineBreakChar(files[fname].toString()))

    const fileToSave = []

    // eslint-disable-next-line no-restricted-syntax
    for (const line of lines) {
      const category = line.split('\t')[0]
      const filename = line.split('\t')[1]

      if (category === 'supplement') {
        const source = files[filename]
        delete files[filename]

        fileToSave.push({
          category: 'supplement',
          filename,
          source,
        })
      }
    }

    return await Promise.all(
      fileToSave.map(async filename => await this.fileSave(filename)),
    )
  }
}

module.exports = Submitted
