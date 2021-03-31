/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  NcbiNotificationMessage,
  ActivityLog,
  Book,
  Organisation,
} = require('@pubsweet/models')

const pick = require('lodash/pick')
const { Chapter, Domain } = require('..')

const SubmitMeta = require('../xmlBaseModel/submitMeta')

const HandleNcbiMessage = require('./handleNcbiMessage')

// const { getPubsub } = pubsubManager

// const logger = getRawLogger()

class FtpSubmitPackage extends HandleNcbiMessage {
  remoteFolderPath = '/submit'
  async handleMessage() {
    for (const notification of this.notifications) {
      const incomingMessage = new NcbiNotificationMessage({
        jobId: notification.data.id,
        data: notification.data,
        topic: notification.topic,
      })

      const incomingMessageSaved = await incomingMessage.save()

      await ActivityLog.query().patch({ objectId: notification.id }).findOne({
        id: incomingMessageSaved.id,
      })

      const submitMeta = new SubmitMeta(
        this.files[notification.data.id].meta.source,
      )

      console.log(submitMeta, this.files[notification.data.id])

      let book = await Book.query().findOne(pick(notification.data, ['domain']))

      const organization = await Organisation.query().findOne({
        abbreviation: notification.data.publisher,
      })

      const {
        convertedFile: { id: fileId, name: filename },
      } = this.files[notification.data.id]

      if (!book) {
        const domain = new Domain({
          organisationId: organization.id,
          domain: notification.data.domain,
          title: notification.data.domain,
          workflow: 'xml',
          settings: {
            chapterIndependently: true,
            formatPublicationDate: 'YYYY',
            formatChapterDate: 'DD/MM/YYYY',
            submitFilesByUpload: false,
          },
        })

        book = await domain.executeCommand('create')
      }

      console.log(book)

      const {
        data: createdBookComponent,
        action,
      } = await Chapter.createVersion({
        bookId: book.id,
        componentType: 'chapter',
        filename,
        fileId,
        ownerId: null,
      })

      console.log(createdBookComponent, action)
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async validateMessage() {
    return true
  }

  async messageProcessed() {
    return await Promise.all(
      this.notifications.map(async notification => {
        await NcbiNotificationMessage.query()
          .patch({
            proccessed: true,
          })
          .findOne({
            jobId: notification.data.id,
            proccessed: false,
          })
      }),
    )
  }
}

module.exports = FtpSubmitPackage
