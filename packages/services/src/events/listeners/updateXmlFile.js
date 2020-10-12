/* eslint-disable no-param-reassign */
/* eslint-disable no-return-await */
/* eslint-disable class-methods-use-this */
const {
  model: BookComponentFile,
} = require('ncbi-data-model/src/bookComponentFile')
const XmlFactory = require('../../xmlBaseModel/xmlFactory')
const PubHistory = require('../../xmlBaseModel/builder/pubHistory')
const ContribGroup = require('../../xmlBaseModel/builder/contribGroup')

const { model: File } = require('ncbi-data-model/src/file')
const { model: BookComponent } = require('ncbi-data-model/src/bookComponent')

class UpdateXmlFile {
  async handle({ data }) {
    const bookComponentVersions = await new BookComponent(data)
      .getBookComponentVersions()
      .orderByRaw('file_versions.version_name::int desc')

    if (bookComponentVersions.fileVersions.length > 0) {
      const convertedFile = await BookComponentFile.query().findOne({
        bookComponentVersionId: bookComponentVersions.fileVersions[0].id,
        category: 'converted',
      })

      const file = await File.query().findOne({ id: convertedFile.fileId })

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

      const source = XmlFactory.replaceXmlTags(file.source, {
        'book-part book-part-meta contrib-group': contrib,
        'book-part book-part-meta pub-history': date,
      })

      await File.query()
        .patch({ source: Buffer.from(source, 'utf8') })
        .findOne({ id: file.id })
    }
  }
}

module.exports = UpdateXmlFile
