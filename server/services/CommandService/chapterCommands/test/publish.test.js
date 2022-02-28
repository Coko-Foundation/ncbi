/* eslint-disable no-shadow */
/* eslint-disable jest/no-disabled-tests */
const { startServer } = require('pubsweet-server')

const { Book, BookComponent, Errors } = require('@pubsweet/models')

const { useTransaction } = require('@coko/server')

const User = require('@pubsweet/model-user/src/user')
const Chapter = require('../chapter')

const dbCleaner = require('../../../../api/graphql/helpers/db_cleaner')

const fixtures = {
  book: {
    title: 'new book',
    type: 'book',
    alias: 1,
    status: 'preview',
    organisationId: '76771786-b7f5-47a2-91cb-a7abfb8ea260',
  },
  bookComponent: {
    title: 'chapter 1',
    type: 'bookComponent',
    status: 'preview',
    alias: 2,
  },
  errors: [
    {
      type: 'errors',
      noticeTypeName: 'WARN_NO_PDF',
      severity: 'warning',
      assignee: 'Publisher',
      errorType: 'No PDF for article',
      message: '<- NO_PDF<br>',
      jobId: '11111',
      errorCategory: 'agreementChecks',
      bcms_id: 2,
    },
  ],
  user: {
    email: 'test@example.com',
    password: 'test',
    type: 'user',
    username: 'testuser',
  },
}

describe('Publish Chapter and Book', () => {
  let server

  beforeAll(async () => {
    server = await startServer()
  })

  afterAll(done => {
    server.close(done)
  })

  beforeEach(async () => {
    await dbCleaner()
    const user = new User(fixtures.user)
    const savedUser = await user.save()
    const book = new Book(fixtures.book)
    await book.save()

    const bookComponent = new BookComponent({
      ...fixtures.bookComponent,
      ownerId: savedUser.id,
    })

    await bookComponent.save()

    await Errors.query().insert(fixtures.errors)
  })

  // eslint-disable-next-line jest/expect-expect
  it.skip('can publish chapter', async () => {
    const { id, ownerId } = await BookComponent.query().findOne({ alias: 2 })

    await useTransaction(async transaction => {
      const chapter = new Chapter({ id, userId: ownerId, transaction })

      await chapter.executeCommand('publishComponent')
    })

    // const afterPublish = await BookComponent.query().findOne({ alias: 2 })
  })
})
