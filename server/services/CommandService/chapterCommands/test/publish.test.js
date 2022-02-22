/* eslint-disable no-shadow */
/* eslint-disable jest/no-disabled-tests */
const { startServer } = require('pubsweet-server')

const { Book, BookComponent, Errors } = require('@pubsweet/models')

const dbCleaner = require('../../../../api/graphql/helpers/db_cleaner')

const fixtures = {
  book: {
    title: 'new book',
    type: 'book',
    alias: '1',
    status: 'preview',
  },
  bookComponent: {
    title: 'chapter 1',
    type: 'bookComponent',
    status: 'preview',
  },
  errors: [
    {
      type: 'errors',
      notice_type_name: 'WARN_NO_PDF',
      severity: 'warning',
      assignee: 'Publisher',
      error_type: 'No PDF for article',
      message: '<- NO_PDF<br>',
      job_id: '11111',
      error_category: 'loading-errors',
      bcms_id: 3378,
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
    const book = new Book(fixtures.book)

    await book.save()

    const bookComponent = new BookComponent(fixtures.bookComponent)
    await bookComponent.save()

    await Errors.query().insert(fixtures.errors)
  })

  // eslint-disable-next-line jest/expect-expect
  it('can get Books', async () => {})
})
