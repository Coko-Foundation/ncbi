/* eslint-disable no-param-reassign */
/* eslint-disable class-methods-use-this */
/* eslint-disable no-return-await */
const ExtractFiles = require('./ExtractFiles')

class WordConverted extends ExtractFiles {
  get packageSchema() {
    return ['convertedFile', 'supportFiles', 'imageFiles', 'supplementaryFiles']
  }

  async categorizeFiles(allFiles, id) {
    this.files[id] = {}

    const files = await Promise.all(
      this.packageSchema.map(async name => {
        const obj = {
          [name]: await this[name](allFiles),
        }

        return obj
      }),
    )

    files.forEach((f, index) => {
      const keys = Object.keys(f)
      this.files[id][keys[0]] = files[index][keys[0]]
    })
  }

  async convertedFile(files) {
    const fileNames = Object.keys(files)

    const filename = fileNames.find(
      file =>
        (file.includes('.xml') || file.includes('.bxml')) &&
        !file.includes('eXtyles'),
    )

    const source = files[filename]
    delete files[filename]

    return await this.fileSave({
      category: 'converted',
      filename,
      source,
    })
  }

  async supportFiles(files) {
    const fileNames = Object.keys(files)

    const filenames = fileNames.filter(
      file =>
        file.includes('eXtyles') ||
        file.includes('meta.xml') ||
        file.includes('manifest.txt'),
    )

    const source = {}

    filenames.forEach(file => {
      source[file] = files[file]
      delete files[file]
    })

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'support',
            filename,
            source: source[filename],
          }),
      ),
    )
  }

  async imageFiles(files) {
    const fileNames = Object.keys(files)

    const filenames = fileNames.filter(
      file =>
        file.toLowerCase().endsWith('.jpg') ||
        file.toLowerCase().endsWith('.jpeg') ||
        file.toLowerCase().endsWith('.png') ||
        file.toLowerCase().endsWith('.gif') ||
        file.toLowerCase().endsWith('.tif') ||
        file.toLowerCase().endsWith('.tiff'),
    )

    const source = {}

    filenames.forEach(file => {
      source[file] = files[file]
      delete files[file]
    })

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'image',
            filename,
            source: source[filename],
          }),
      ),
    )
  }

  async supplementaryFiles(files) {
    const filenames = Object.keys(files)

    return await Promise.all(
      filenames.map(
        async filename =>
          await this.fileSave({
            category: 'supplementary',
            filename,
            source: files[filename],
          }),
      ),
    )
  }
}

module.exports = WordConverted
