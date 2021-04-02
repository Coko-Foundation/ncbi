/* eslint-disable consistent-return */
/* eslint-disable no-return-await */
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
/* eslint-disable no-restricted-syntax */
const {
  NcbiNotificationMessage,
  // ActivityLog,
  Book,
  Organisation,
} = require('@pubsweet/models')

const { Chapter } = require('..')

const SubmitMeta = require('../xmlBaseModel/submitMeta')

const HandleNcbiMessage = require('./handleNcbiMessage')

const { PackageCollection } = require('..')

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

      await incomingMessage.save()

      // await ActivityLog.query()
      //   .patch({ objectId: incomingMessageSaved.id })
      //   .findOne({
      //     id: notification.id,
      //   })

      const submitMeta = new SubmitMeta(
        this.files[notification.data.id].meta.source,
      )

      const organization = await Organisation.query().findOne({
        abbreviation: notification.data.publisher.toLowerCase(),
      })

      if (!organization) {
        throw Error(
          `There is not a organization in the bcms with abbrevation ${notification.data.publisher.toLowerCase()}`,
        )
      }

      const book = await Book.query().findOne({
        organisationId: organization.id,
        domain: submitMeta.domainId,
      })

      const { source } = this.files[notification.data.id]

      if (!book) {
        throw Error(
          `There is no book id ${submitMeta.domainId} for publisher ${notification.data.publisher}`,
        )

        // const domain = new Domain({
        //   organisationId: organization.id,
        //   domain: submitMeta.domainId,
        //   title: submitMeta.domainId,
        //   workflow: 'xml',
        //   settings: {
        //     chapterIndependently: true,
        //     formatPublicationDate: 'YYYY',
        //     formatChapterDate: 'DD/MM/YYYY',
        //     submitFilesByUpload: false,
        //   },
        // })

        // book = await domain.executeCommand('create')
      }

      await this.sentForConversion(book, source, submitMeta)
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async sentForConversion(book, sourceFile, submitMeta) {
    const iteration = await PackageCollection.sendForConversion(
      'xmlConversion',
      [[sourceFile]],
      {
        domain: submitMeta.domainId,
        chapter: submitMeta.chapterId,
      },
    )

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value

      const { data: createdBookComponent } = await Chapter.createVersion({
        bookId: book.id,
        componentType: 'chapter',
        filename: sourceFile.name,
        fileId: sourceFile.id,
        ownerId: null,
      })

      data.bookComponentId = createdBookComponent.id
      msg = await iteration.next()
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
