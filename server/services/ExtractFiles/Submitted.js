const ExtractFiles = require('./ExtractFiles')

class Submitted extends ExtractFiles {
  async categorizeFiles(allFiles, id) {
    this.files[id] = {}

    const fileNames = Object.keys(allFiles)

    const fname = fileNames.find(file => file.includes('manifest.txt'))

    const lines = allFiles[fname]
      .toString()
      .split(this.getLineBreakChar(allFiles[fname].toString()))

    // eslint-disable-next-line no-restricted-syntax
    for (const line of lines) {
      let category = line.split('\t')[0]
      const filename = line.split('\t')[1]

      // We need a better way to match files that come from different workflows
      category = category === 'chapter' ? 'sourceFile' : category

      if (category && filename && allFiles[filename]) {
        const data = {
          category,
          filename,
          source: allFiles[filename],
        }

        // eslint-disable-next-line no-await-in-loop
        this.files[id][category] = await this.fileSave(data)
      }
    }
  }
}

module.exports = Submitted
