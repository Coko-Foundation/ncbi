/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
const { File, BookComponent } = require('@pubsweet/models')
const XmlFactory = require('../../xmlBaseModel/xmlFactory')
const PubHistory = require('../../xmlBaseModel/builder/pubHistory')
const ContribGroup = require('../../xmlBaseModel/builder/contribGroup')

class UpdateXmlFile {
  async handle({ data }) {
    const [convertedFile] = await new BookComponent(
      data,
    ).getLatestBookComponentFiles('converted')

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

      const source = XmlFactory.replaceXmlTags(convertedFile.file.source, {
        'book-part-meta contrib-group': contrib,
        'book-part-meta pub-history': date,
      })

      await File.query()
        .patch({ source: Buffer.from(source, 'utf8') })
        .findOne({ id: convertedFile.file.id })
    }
  }
}

module.exports = UpdateXmlFile
