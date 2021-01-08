const { NcbiNotificationMessage } = require('@pubsweet/models')
const BookComponentConversion = require('../bookComponent/bookComponentConversion')
const NcbiParse = require('../ncbiConnectionManager/ncbiParse')

const ExtractFiles = require('../ncbiConnectionManager/ExtractFiles')

// eslint-disable-next-line import/newline-after-import
;(async () => {
  const notificationData = await NcbiNotificationMessage.query().findOne({
    job_id: '76713b',
  })

  const entity = new BookComponentConversion()

  const notifications = []
  // Parse Message
  const ncbiParse = new NcbiParse('convert_word_book_chapter_receipt')

  const parsed = await ncbiParse.parseMessage(
    JSON.stringify(notificationData.data),
  )

  if (parsed) {
    notifications.push(ncbiParse)
  }

  const extractFiles = new ExtractFiles(notifications)
  entity.setFiles(await extractFiles.start())
  entity.setNotifications(notifications)

  await entity.handleMessage()

  await Promise.all(
    notifications.map(async notification => {
      await NcbiNotificationMessage.query()
        .patch({
          proccessed: true,
        })
        .findOne({
          jobId: notification.data.job_id || notification.data.package_id,
          proccessed: false,
          uploaded: true,
        })
        .debug()
    }),
  )
})()
