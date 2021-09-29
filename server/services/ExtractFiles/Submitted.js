/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
const ExtractFiles = require('./ExtractFiles')

class Submitted extends ExtractFiles {
  // eslint-disable-next-line class-methods-use-this
  get packageSchema() {
    // Support should be the last category because it gets all other files that didnot make it to a category
    return ['source', 'image', 'supplement', 'pdf', 'cover', 'support']
  }

  async source(files) {
    const fileNames = Object.keys(files)

    // Make sure we dont match on things like __MACOSX/._manifest.txt
    const fname = fileNames.find(
      file => file.match(/^manifest[.]txt$/) !== null,
    )

    const lines = files[fname]
      .toString()
      .replace(/(\r\n|\n|\r)/gm, '\n')
      .split('\n')

    const fileToSave = []

    // eslint-disable-next-line no-restricted-syntax
    for (const line of lines) {
      const category = line.split('\t')[0]
      const filename = line.split('\t')[1]

      if (
        category === 'chapter' ||
        category === 'book' ||
        category === 'fm' ||
        category === 'part' ||
        category === 'addendum' ||
        category === 'appendix' ||
        category === 'main_xml'
      ) {
        const source = files[filename]
        delete files[filename]

        fileToSave.push({
          category: 'source',
          filename,
          source,
          fileType: category,
          tag: category === 'main_xml' ? 'main_xml' : null,
        })
      }
    }

    // Set main_xml tag if there is no main_xml at manifest
    if (fileToSave.every(f => f.tag === null)) {
      const objIndex = fileToSave.findIndex(f => f.fileType === 'book')

      if (objIndex >= 0) {
        fileToSave[objIndex].tag = 'main_xml'
      }
    }

    return await Promise.all(
      fileToSave.map(async filename => {
        const file = await this.fileSave(filename)
        return { ...file, tag: filename.tag }
      }),
    )
  }

  async cover(files) {
    const fileNames = Object.keys(files)

    // Make sure we dont match on things like __MACOSX/._manifest.txt
    const fname = fileNames.find(
      file => file.match(/^manifest[.]txt$/) !== null,
    )

    const lines = files[fname]
      .toString()
      .replace(/(\r\n|\n|\r)/gm, '\n')
      .split('\n')

    const fileToSave = []

    // eslint-disable-next-line no-restricted-syntax
    for (const line of lines) {
      const category = line.split('\t')[0]
      const filename = line.split('\t')[1]

      if (category === 'cover') {
        const source = files[filename]
        delete files[filename]

        fileToSave.push({
          category: 'cover',
          filename,
          source,
          tag: null,
        })
      }
    }

    return await Promise.all(
      fileToSave.map(async filename => {
        const file = await this.fileSave(filename)
        return { ...file, tag: filename.tag }
      }),
    )
  }

  async pdf(files) {
    const fileNames = Object.keys(files)

    // Make sure we dont match on things like __MACOSX/._manifest.txt
    const fname = fileNames.find(
      file => file.match(/^manifest[.]txt$/) !== null,
    )

    const lines = files[fname]
      .toString()
      .replace(/(\r\n|\n|\r)/gm, '\n')
      .split('\n')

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
          tag: category === 'book_pdf' ? 'book_pdf' : null,
        })
      }
    }

    return await Promise.all(
      fileToSave.map(async filename => {
        const file = await this.fileSave(filename)
        return { ...file, tag: filename.tag }
      }),
    )
  }

  async supplement(files) {
    const fileNames = Object.keys(files)

    // Make sure we dont match on things like __MACOSX/._manifest.txt
    const fname = fileNames.find(
      file => file.match(/^manifest[.]txt$/) !== null,
    )

    const lines = files[fname]
      .toString()
      .replace(/(\r\n|\n|\r)/gm, '\n')
      .split('\n')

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

  async image(files) {
    const fileNames = Object.keys(files)

    // Make sure we dont match on things like __MACOSX/._manifest.txt
    const fname = fileNames.find(
      file => file.match(/^manifest[.]txt$/) !== null,
    )

    const lines = files[fname]
      .toString()
      .replace(/(\r\n|\n|\r)/gm, '\n')
      .split('\n')

    const fileToSave = []

    // eslint-disable-next-line no-restricted-syntax
    for (const line of lines) {
      const category = line.split('\t')[0]
      const filename = line.split('\t')[1]

      if (category === 'image') {
        const source = files[filename]
        delete files[filename]

        fileToSave.push({
          category: 'image',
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
