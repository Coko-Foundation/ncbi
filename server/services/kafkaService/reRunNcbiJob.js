const { NcbiNotificationMessage } = require('@pubsweet/models')
const BookComponentConversion = require('../bookComponent/bookComponentConversion')
const NcbiParse = require('../ncbiConnectionManager/ncbiParse')

const ExtractFiles = require('../ncbiConnectionManager/ExtractFiles')

// eslint-disable-next-line import/newline-after-import
;(async () => {
  const notification = await NcbiNotificationMessage.query().findOne({
    job_id: '1a9e36',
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

  const messagesProccessed = await entity.handleMessage()

  await Promise.all(
    messagesProccessed.map(async message => {
      if (message.bookComponent) {
        await NcbiNotificationMessage.query()
          .patch({
            proccessed: true,
          })
          .findOne({
            jobId: message.jobId,
            proccessed: false,
            uploaded: true,
          })
      }
    }),
  )
})()
