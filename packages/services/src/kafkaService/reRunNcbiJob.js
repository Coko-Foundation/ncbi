const BookComponentConversion = require('../bookComponent/bookComponentConversion')
const {
  model: NcbiNotificationMessage,
} = require('ncbi-data-model/src/ncbiNotificationMessage')
const NcbiParse = require('../ncbiConnectionManager/ncbiParse')
const ExtractFiles = require('../ncbiConnectionManager/ExtractFiles')
const PreviewCreate = require('../bookComponent/previewCreate')

// eslint-disable-next-line import/newline-after-import
;(async () => {
  const notification = await NcbiNotificationMessage.query().findOne({
    job_id: 'aef833',
  })

  const entity = new BookComponentConversion()

  const notifications = []
  // Parse Message
  const ncbiParse = new NcbiParse('convert_word_book_chapter_receipt')
  const parsed = await ncbiParse.parseMessage(JSON.stringify(notification.data))

  if (parsed) {
    notifications.push(ncbiParse)
  }

  const extractFiles = new ExtractFiles(notifications)
  entity.setFiles(await extractFiles.start())
  entity.setNotifications(notifications)

  const messageProccessed = await entity.handleMessage()

  if (messageProccessed) {
    await NcbiNotificationMessage.query()
      .patch({
        proccessed: true,
      })
      .findOne({
        jobId: messageProccessed.baseModel.jobId,
        proccessed: false,
        uploaded: true,
      })
  }

  const previewCreate = new PreviewCreate(messageProccessed)

  await previewCreate.start()
})()
