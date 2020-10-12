/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const InputMessage = require('../ncbiConnectionManager/inputMessage')
const BookPart = require('../xmlBaseModel/bookPart')
const BookComponentService = require('./bookComponentService')
const PreviewCreate = require('../bookComponent/previewCreate')

class BookComponentConversion extends InputMessage {
  async handleMessage() {
    for (const val of this.notifications) {
      let parsedData = {}
      const { source, name } = this.files[val.data.job_id].convertedFile
      try {
        parsedData = new BookPart(source.toString())
      } catch (e) {
        console.log(e)
      }

      const {
        model: { bookId, metadata },
      } = await BookComponentService.getBookComponent({
        job_id: val.data.job_id,
      })

      if (parsedData) {
        const createdBookComponent = await BookComponentService.CreateNewVersion(
          {
            abstract: parsedData.metadata.abstract,
            bookId,
            componentType: parsedData.type,
            files: await this.transformFiles(val.data.job_id),
            job_id: val.data.job_id,
            metadata: {
              ...parsedData.metadata,
              book_component_id: parsedData.id,
              date_created: await parsedData.metadata.date_created,
              date_updated: await parsedData.metadata.date_updated,
              fileId: metadata.fileId,
              filename: name,
              section_titles: (
                (parsedData.body || parsedData.namedBookPartBody || {})
                  .section || []
              ).map(sec => sec.title),
            },
            status: val.hasErrors() ? 'error' : 'converting',
            title: parsedData.metadata.title,
          },
        )

        // if (!val.hasErrors()) {
        const previewCreate = new PreviewCreate(createdBookComponent)
        await previewCreate.start()
        // }

        return createdBookComponent
      }

      return false
    }
  }

  async transformFiles(jobId) {
    const {
      model: { metadata },
    } = await BookComponentService.getBookComponent({
      job_id: jobId,
    })

    return [
      {
        bookComponentId: null,
        category: 'source',
        fileId: metadata.fileId,
      },
      {
        bookComponentId: null,
        category: 'converted',
        fileId: this.files[jobId].convertedFile.id,
      },
      ...this.files[jobId].supportFiles.map(support => ({
        bookComponentId: null,
        category: support.category,
        fileId: support.id,
      })),
      ...this.files[jobId].imageFiles.map(image => ({
        bookComponentId: null,
        category: image.category,
        fileId: image.id,
      })),
    ]
  }
}

module.exports = BookComponentConversion
