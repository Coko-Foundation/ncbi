const ChapterPackage = require('../ncbiConnectionManager/chapterPackage')

class PreviewCreate {
  constructor(bookComponentService) {
    this.bookComponentService = bookComponentService
  }

  async start() {
    const fileVersion = await this.bookComponentService.latestBookComponentVersion(
      { addSource: true },
    )

    const packageFiles = fileVersion.files
      .filter(
        file =>
          file.category === 'image' ||
          file.category === 'converted' ||
          file.category === 'supplementary',
      )
      .map(file => ({
        ...file,
        chapter: fileVersion.metadata.book_component_id,
        versionName: fileVersion.versionName,
      }))

    const iteration = await ChapterPackage.sendforConversion([packageFiles])
    const msg = await iteration.next()
    console.log(msg)
  }
}

module.exports = PreviewCreate
