/* eslint-disable no-unused-vars */
/* eslint-disable jest/no-disabled-tests */
const { BookComponent, User } = require('@pubsweet/models')

const { db } = require('@coko/server')

const { startServer } = require('pubsweet-server')
// eslint-disable-next-line import/no-extraneous-dependencies
const supertest = require('supertest')

const authentication = require('pubsweet-server/src/authentication')
// const { createBookAndOrganization } = require('../../book/test/book_test')
const _ = require('lodash')
const dbCleaner = require('../../helpers/db_cleaner')
const addSeedFactory = require('../../../../services/dbSeederFactory')

const fixtures = {
  otherUser: {
    email: 'some1@example.com',
    type: 'user',
    username: 'test1',
  },
  otherUser1: {
    email: 'some2@example.com',
    type: 'user',
    username: 'test2',
  },
  user: {
    email: 'test@example.com',
    password: 'test',
    type: 'user',
    username: 'testuser',
  },
}

describe.skip('BookComponent GraphQL', () => {
  let token
  let user
  let server
  let graphqlQuery
  let graphqlQueryUpload

  beforeAll(async () => {
    server = await startServer()
    await dbCleaner()
    user = await new User(fixtures.user).save()
    token = authentication.token.create(user)

    graphqlQuery = (query, variables) => {
      const request = supertest(server)
      const req = request.post('/graphql').send({ query, variables })
      if (token) req.set('Authorization', `Bearer ${token}`)
      return req
    }

    graphqlQueryUpload = (query, variables) => {
      const request = supertest(server)

      const req = request
        .post('/graphql')
        .field(
          'operations',
          JSON.stringify({
            operationName: null,
            query,
            variables,
          }),
        )
        .field(
          'map',
          JSON.stringify({
            0: ['variables.file.data'],
          }),
        )
        .attach('0', Buffer.from('hello world'), 'hello.txt')

      if (token) req.set('Authorization', `Bearer ${token}`)
      return req
    }
  })

  afterAll(done => {
    server.close(done)
  })

  afterEach(async () => {
    await dbCleaner()
  })

  /* eslint-disable-next-line jest/no-commented-out-tests */
  // it('can upload a new version of bookComponent', async () => {
  //   const input = {
  //     email: 'org@test.org',
  //     name: 'testorg',
  //   }

  //   const createInput = {
  //     settings: {
  //       chapterIndependently: false,
  //       wholeBook: false,
  //       eachChapter: true,
  //       multiplePublishedVersions: true,
  //     },
  //     title: 'test book',
  //     workflow: 'word',
  //   }

  //   const { book } = await createBookAndOrganization(
  //     input,
  //     createInput,
  //     graphqlQuery,
  //   )

  //   const { body } = await graphqlQueryUpload(
  //     `mutation($file: FileUploadInput, $id: ID!) {
  //       uploadFileVersion(file: $file, id: $id) {
  //           id
  //           title
  //           versionName
  //         }
  //       }`,
  //     {
  //       file: { data: '' },
  //       id: bookComponent.model.id,
  //     },
  //   )

  //   const [previousBookComponent] = await FileVersion.query().where(
  //     'bookComponentId',
  //     '=',
  //     bookComponent.model.id,
  //   )

  //   expect(previousBookComponent.versionName).toBe('1')
  //   expect(body.data.uploadBookComponentVersion.versionName).toBe('2')
  // })

  /* eslint-disable-next-line jest/no-commented-out-tests */
  // it('can publish multiple bookComponents', async () => {
  //   const input = {
  //     email: 'org@test.org',
  //     name: 'testorg',
  //   }

  //   const createInput = {
  //     settings: {
  //       chapterIndependently: false,
  //       wholeBook: false,
  //       eachChapter: true,
  //       multiplePublishedVersions: true,
  //     },
  //     title: 'test book',
  //     workflow: 'word',
  //   }

  //   const { book } = await createBookAndOrganization(
  //     input,
  //     createInput,
  //     graphqlQuery,
  //   )

  //   const { body } = await graphqlQueryUpload(
  //     `mutation($files: [FileUploadInput!], $id: ID!, $versionName: Int) {
  //       uploadConvertFiles(files: $files, id: $id, versionName: $versionName) {
  //           id
  //           title
  //           versionName
  //         }
  //       }`,
  //     {
  //       files: [{ data: '' }],
  //       id: book.data.createBook.id,
  //     },
  //   )

  //   /* eslint-disable-next-line no-console */
  //   console.log(body)
  // })
})

describe('searchBookComponents GraphQL', () => {
  let token
  let server
  let seeder
  let graphqlQuery
  let testBook1
  let testBook2

  const makeSearchQuery = ({ skip, take, search, criteria = [] }) => {
    // Convert nested arguments to graphql arguments
    const argsString = value => {
      if (value === 0) {
        return '0'
      }

      if (value.constructor === String) {
        return `"${value}"`
      }

      if (value.constructor === Object) {
        const mapped = Object.keys(value).map(
          k => `${k}: ${argsString(value[k])}`,
        )

        return `{${_.join(mapped, ', ')}}`
      }

      if (value instanceof Array) {
        return `[${_.join(
          value.map(o => argsString(o)),
          ', ',
        )}]`
      }

      return value || ''
    }

    // Prepare template arguments
    let input = {}

    if (skip || skip === 0) {
      input.skip = skip
    }

    if (take || take === 0) {
      input.take = take
    }

    if (search) {
      criteria.push({
        field: 'search',
        operator: { ...{}, [search[0]]: search[1] },
      })
    }

    if (criteria) {
      _.set(input, 'search.criteria', criteria)
    }

    input = argsString(input)

    // Render and return template
    return `{searchBookComponents(input: ${input}){
  metadata{skip, take, total}, results{id, updated, bookId, divisionId, title, 
  alias, metadata{filename, sub_title}}}}`
  }

  beforeAll(async () => {
    seeder = addSeedFactory()
    server = await startServer()

    graphqlQuery = (query, variables) => {
      const request = supertest(server)
      const req = request.post('/graphql').send({ query, variables })
      if (token) req.set('Authorization', `Bearer ${token}`)
      return req
    }
  })

  afterAll(done => {
    server.close(done)
  })

  afterEach(async () => {
    await db.raw('ROLLBACK')
  })

  beforeEach(async () => {
    await db.raw('BEGIN')

    const { user } = await seeder.insert('addAdmin', {
      password: '123456789',
      username: 'admin',
      email: 'admin@admin.com',
    })

    testBook1 = await seeder.insert('addBookDetailed', {
      user,
      book: { settings: { toc: { order_chapters_by: 'number' } } },
      frontMatter: {
        bookComponents: [
          {
            title: 'Front matter 1: Apple and banana jam',
            alias: '1001.1',
            metadata: {
              sub_title: 'the home kitchen',
            },
          },
          {
            title: 'Front matter 2: Cats and dogs',
            alias: '1002.1',
            metadata: {
              sub_title: 'keeping the kitchen clean',
              filename: 'file.docx',
            },
          },
        ],
      },
      body: {
        bookComponents: [
          {
            title: 'Part 1: Basic cooking skills',
            bookComponents: [
              {
                title: 'Basic cooking: Apple and banana jam',
                alias: '2001.1',
                metadata: {
                  filename: 'fruit2.docx',
                },
              },
              {
                title: 'Basic cooking: Roasting, baking and stuff',
                alias: '2002.1',
                metadata: {
                  sub_title: 'Beyond jam!',
                  filename: 'kitchen_skills.docx',
                },
              },
            ],
          },
          {
            title: 'Part 2: Advanced cooking skills',
            bookComponents: [
              { title: 'Advanced cooking: Everything else', alias: '2003.1' },
            ],
          },
        ],
      },
      backMatter: { bookComponents: [{ title: 'Appendix', alias: '3001.1' }] },
    })

    testBook2 = await seeder.insert('addBookDetailed', {
      user,
      book: { settings: { toc: { order_chapters_by: 'number' } } },
      frontMatter: { bookComponents: [] },
      body: {
        bookComponents: [
          { title: 'ABC: Apple to zebra', metadata: { filename: 'abc.docx' } },
        ],
      },
      backMatter: { bookComponents: [] },
    })

    // Randomly update all BookComponent records; for testing order by updated
    // This ensures that no records have the same updated value
    const bookComponents = _.shuffle(await BookComponent.query())

    const updateBookComponents = async (i = 0) => {
      if (i >= bookComponents.length) {
        return
      }

      await BookComponent.query()
        .findById(bookComponents[i].id)
        .patch({ abstract: 'Something' })

      const sleep = delay => new Promise(resolve => setTimeout(resolve, delay))
      // Place at least 5 milliseconds between updates
      await sleep(5)
      await updateBookComponents(i + 1)
    }

    await updateBookComponents(0)
  })

  it('returns an error because operator is not "containsAny"', async () => {
    const { body } = await graphqlQuery(
      makeSearchQuery({
        skip: 0,
        take: 15,
        search: ['contains', 'throw an error'],
      }),
    )

    expect(body.data).toBe(null)

    expect(body.errors).toEqual([
      {
        name: 'GraphQLError',
        message: "'search' is required to use the 'containsAny' operator",
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      },
    ])
  })

  it('returns book components from multiple books and divisions', async () => {
    const { body } = await graphqlQuery(
      makeSearchQuery({ search: ['containsAny', 'apple'] }),
    )

    expect(body.errors).toBe(undefined)
    expect(Object.keys(body.data)).toEqual(['searchBookComponents'])

    expect(Object.keys(body.data.searchBookComponents)).toEqual([
      'metadata',
      'results',
    ])

    expect(body.data.searchBookComponents.metadata).toEqual({
      skip: '0',
      take: '-1',
      total: '3',
    })

    const { results } = body.data.searchBookComponents
    expect(results instanceof Array).toBe(true)
    expect(results.length).toEqual(3)

    // Should be ordered by most recently updated
    expect(results[0].updated > results[1].updated).toBe(true)
    expect(results[1].updated > results[2].updated).toBe(true)

    // "apple" only occurs once per division
    expect(results[0].divisionId !== results[1].divisionId).toBe(true)
    expect(results[0].divisionId !== results[2].divisionId).toBe(true)
    expect(results[2].divisionId !== results[1].divisionId).toBe(true)

    // "apple" is only found in titles so check that titles match
    expect(results[0].title.toLowerCase().search('apple') > -1).toBe(true)
    expect(results[1].title.toLowerCase().search('apple') > -1).toBe(true)
    expect(results[2].title.toLowerCase().search('apple') > -1).toBe(true)
  })

  it('returns book components from multiple divisions in 1 book', async () => {
    const { body } = await graphqlQuery(
      makeSearchQuery({
        search: ['containsAny', 'apple file bcms2003'],
        criteria: [{ field: 'bookId', operator: { eq: testBook1.book.id } }],
      }),
    )

    expect(body.errors).toBe(undefined)
    expect(Object.keys(body.data)).toEqual(['searchBookComponents'])

    expect(Object.keys(body.data.searchBookComponents)).toEqual([
      'metadata',
      'results',
    ])

    expect(body.data.searchBookComponents.metadata).toEqual({
      skip: '0',
      take: '-1',
      total: '4',
    })

    const { results } = body.data.searchBookComponents
    expect(results instanceof Array).toBe(true)
    expect(results.length).toEqual(4)

    // Should be ordered by most recently updated
    expect(results[0].updated > results[1].updated).toBe(true)
    expect(results[1].updated > results[2].updated).toBe(true)
    expect(results[2].updated > results[3].updated).toBe(true)

    const appleMatch1 = _.find(results, {
      title: 'Front matter 1: Apple and banana jam',
    })

    const appleMatch2 = _.find(results, {
      title: 'Basic cooking: Apple and banana jam',
    })

    const fileMatch = _.find(results, {
      title: 'Front matter 2: Cats and dogs',
    })

    const bcmsMatch = _.find(results, {
      title: 'Advanced cooking: Everything else',
    })

    // Run some checks to confirm the data is good
    expect(appleMatch1.divisionId).toEqual(testBook1.frontMatter.id)
    expect(appleMatch2.divisionId).toEqual(testBook1.body.id)
    expect(fileMatch.metadata.filename).toEqual('file.docx')
    expect(bcmsMatch.alias).toEqual('bcms2003.1')
  })
})
