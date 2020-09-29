/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const InputMessage = require('../ncbiConnectionManager/inputMessage')
// const BookPart = require('../xmlBaseModel/bookPart')

class BookComponentConversion extends InputMessage {
  async handleMessage() {
    // for (const val of this.notifications) {
    // const source = this.getConvertedXmlFile(val.data.jobId)
    // try {
    //   parsedData = new BookPart(source)
    // } catch (e) {
    //   console.log(e)
    // }
    //         if (parsedData) {
    //           return await BookComponentService.CreateNewVersion(
    //             {
    //               abstract: parsedData.metadata.abstract,
    //               bookId,
    //               componentType: parsedData.type,
    //               files: filesModel,
    //               metadata: {
    //                 ...parsedData.metadata,
    //                 book_component_id: parsedData.id,
    //                 date_created: await parsedData.metadata.date_created,
    //                 date_updated: await parsedData.metadata.date_updated,
    //                 filename: sourceFile.name,
    //                 section_titles: (
    //                   (parsedData.body || parsedData.namedBookPartBody || {})
    //                     .section || []
    //                 ).map(sec => sec.title),
    //               },
    //               title: parsedData.metadata.title,
    //             },
    //             context.user,
    //           )
    //         }
    // BookComponent.query()
    //   .patch({})
    //   .findOne({ jobId: val.data.job_id })
    // }

    console.log('------------------------------------')
    console.log(this.notifications)
    console.log('------------------------------------')
    console.log(this.files)
  }

  getConvertedXmlFile(jobId) {
    this.files[jobId].find()
  }
}

module.exports = BookComponentConversion
