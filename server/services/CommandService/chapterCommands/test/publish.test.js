/* eslint-disable no-shadow */
/* eslint-disable jest/no-disabled-tests */
const { startServer } = require('pubsweet-server')

const { db } = require('@coko/server')

// const Chapter = require('../chapter')

const addSeedFactory = require('../../../dbSeederFactory')
// const fixtures = {
//   book: {
//     id: 'd619304c-8d2a-4234-9404-c030206f9883',
//     title: 'new book',
//     type: 'book',
//     alias: 1,
//     status: 'preview',
//     organisationId: '76771786-b7f5-47a2-91cb-a7abfb8ea260',
//   },
//   organisation: {
//     id: '76771786-b7f5-47a2-91cb-a7abfb8ea260',
//     name: 'Organisation A',
//   },
//   bookComponent: {
//     title: 'chapter 1',
//     type: 'bookComponent',
//     status: 'preview',
//     alias: 2,
//     bookId: 'd619304c-8d2a-4234-9404-c030206f9883',
//     divisionId: 'f2040db1-0d2d-4a30-b268-03f3009dd89a',
//   },
//   errors: [
//     {
//       type: 'errors',
//       noticeTypeName: 'WARN_NO_PDF',
//       severity: 'warning',
//       assignee: 'Publisher',
//       errorType: 'No PDF for article',
//       message: '<- NO_PDF<br>',
//       jobId: '11111',
//       errorCategory: 'agreementChecks',
//       bcms_id: 2,
//     },
//   ],
//   user: {
//     email: 'test@example.com',
//     password: 'test',
//     type: 'user',
//     username: 'testuser',
//   },
// }

describe('Publish Chapter and Book', () => {
  let server
  const seeder = addSeedFactory()

  afterEach(async () => {
    await db.raw('ROLLBACK')
  })

  beforeAll(async () => {
    server = await startServer()
  })

  afterAll(done => {
    server.close(done)
  })

  beforeEach(async () => {
    await db.raw('BEGIN')

    const user = await seeder.insert('user', {})

    const book = await seeder.insert('book', {
      user,
      division: null,
    })

    const division = await seeder.insert('division', { book })

    await seeder.insert('bookComponent', { book, user, division })
    // const user = new User(fixtures.user)
    // const savedUser = await user.save()

    // const organisation = new Organisation(fixtures.organisation)
    // await organisation.save()

    // const book = new Book(fixtures.book)
    // await book.save()

    // const bookComponent = new BookComponent({
    //   ...fixtures.bookComponent,
    //   ownerId: savedUser.id,
    // })

    // await bookComponent.save()

    // await Errors.query().insert(fixtures.errors)
  })

  // eslint-disable-next-line jest/expect-expect
  it('can publish chapter', async () => {
    // eslint-disable-next-line no-console
    console.log(seeder)
    // const { id, ownerId } = await BookComponent.query().findOne({ alias: 2 })
    // await useTransaction(async transaction => {
    //   const chapter = new Chapter({ id, userId: ownerId, transaction })
    //   await chapter.executeCommand('publishComponent')
    // })
    // const afterPublish = await BookComponent.query().findOne({ alias: 2 })
    // console.log(afterPublish)
  })
})
