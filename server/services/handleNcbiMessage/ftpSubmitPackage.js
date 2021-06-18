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

const { PackageCollection, Domain } = require('..')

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
        this.extract.files[notification.data.id]['meta.xml'],
      )

      const organization = await Organisation.query().findOne({
        abbreviation: notification.data.publisher,
      })

      if (!organization) {
        throw Error(
          `There is not a organization in the bcms with abbrevation ${notification.data.publisher}`,
        )
      }

      let [book] = await Book.query()
        .where(builder => {
          builder
            .where('alias', submitMeta.bookSubmitId.replace('BCMS', ''))
            .orWhere(
              'bookSubmitId',
              submitMeta.bookSubmitId.replace('BCMS', ''),
            )
        })
        .andWhere({ organisationId: organization.id })

      if (!book) {
        if (submitMeta.submissionType === 'book') {
          const domain = new Domain({
            bookSubmitId: submitMeta.bookSubmitId,
            title: submitMeta.domainId,
            workflow: submitMeta.workflow,
            organisationId: organization.id,
            settings: {
              chapterIndependently: false,
              formatPublicationDate: 'YYYY',
              formatChapterDate: null,
            },
            user: null,
          })

          book = await domain.executeCommand('create')

          // create bookComponent only for the case of wholebook scenario
          // with empty filename
          if (book.settings && book.settings.chapterIndependently === false) {
            await Chapter.createVersion({
              bookId: book.id,
              versionName: '1',
              componentType: 'chapter',
              filename: null,
              fileId: null,
              ownerId: null,
              files: [],
              isWholeBook: true,
            })
          }
        } else {
          throw Error(
            `There is no book id ${submitMeta.domainId} for publisher ${notification.data.publisher}`,
          )
        }
      }

      await this.sentForConversion(book, notification, submitMeta)
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async sentForConversion(book, notification, submitMeta) {
    const files = await this.transformFiles(notification.data.id)

    const { source } = this.extract.filesCategory[notification.data.id]

    const { data: createdBookComponent } = await Chapter.createVersion({
      bookId: book.id,
      componentType: 'chapter',
      filename: source.find(s => s.category === 'source').name,
      fileId: source.find(s => s.category === 'source').id,
      ownerId: null,
      files,
      isWholeBook: submitMeta.submissionType === 'book',
    })

    let iteration = {}

    if (submitMeta.submissionType === 'book') {
      iteration = await PackageCollection.sendForConversion(
        'wholeBookXmlConversion',
        [source],
        {
          domain: submitMeta.domainId,
        },
      )
    } else if (submitMeta.submissionType === 'chapter') {
      iteration = await PackageCollection.sendForConversion(
        'xmlConversion',
        [source],
        {
          domain: book.domain,
          chapter: submitMeta.chapterId,
        },
      )
    }

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value

      // const { data: createdBookComponent } = await Chapter.createVersion({
      //   bookId: book.id,
      //   componentType: 'chapter',
      //   filename: source.find(s => s.category === 'source').name,
      //   fileId: source.find(s => s.category === 'source').id,
      //   ownerId: null,
      //   files,
      //   isWholeBook: submitMeta.submissionType === 'book',
      // })

      const chapter = new Chapter({ id: createdBookComponent.id })

      await chapter.executeCommand('submitComponent')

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
