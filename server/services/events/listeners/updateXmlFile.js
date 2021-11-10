/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
const { BookComponent } = require('@pubsweet/models')
const XmlFactory = require('../../xmlBaseModel/xmlFactory')
const PubHistory = require('../../xmlBaseModel/builder/pubHistory')
const ContribGroup = require('../../xmlBaseModel/builder/contribGroup')
const FileService = require('../../file/fileService')

class UpdateXmlFile {
  async handle({ data }) {
    const [convertedFile] = await BookComponent.latestComponentFiles(
      data,
      'converted',
    )

    if (convertedFile) {
      const pubHistory = new PubHistory({
        date: {
          created: data.metadata.date_created,
          updated: data.metadata.date_updated,
        },
      })

      const date = pubHistory.build()

      const contribGroup = new ContribGroup({
        author: data.metadata.author || [],
        editor: data.metadata.editor || [],
      })

      const contrib = contribGroup.build()

      let content = await FileService.getSourceToBuffer(convertedFile.file.id)

      content = XmlFactory.replaceXmlTags(content, {
        'book-part-meta contrib-group': contrib,
        'book-part-meta pub-history': date,
      })

      await FileService.update(convertedFile.file.id, {
        content,
        filename: convertedFile.file.name,
      })
    }
  }
}

module.exports = UpdateXmlFile
