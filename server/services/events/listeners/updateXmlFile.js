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
      const pubHistory = PubHistory.pubHistoryData(data.metadata, {})
      const date = pubHistory ? pubHistory.build() : ''

      // We need to fudge up 'collaborativeAuthors' array to shove
      // the data into a key 'givenName' , to match the data structure
      // at the book level metadata.
      // c.f ContribGroup, and contrib, tocEntry
      if (data.metadata.collaborativeAuthors) {
        data.metadata.collaborativeAuthors = data.metadata.collaborativeAuthors.map(
          cauthor => {
            return { givenName: cauthor }
          },
        )
      }

      const contribGroup = ContribGroup.contribGroupData(data.metadata, {})
      const contrib = contribGroup ? contribGroup.build() : ''

      let content = await FileService.getSourceToBuffer(convertedFile.file.id)

      content = XmlFactory.replaceXmlTags(
        content,
        {
          'book-part-meta contrib-group': contrib,
          'book-part-meta pub-history': date,
        },
        true,
      )

      await FileService.update(convertedFile.file.id, {
        content,
        filename: convertedFile.file.name,
      })
    }
  }
}

module.exports = UpdateXmlFile
