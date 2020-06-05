/* eslint-disable jest/no-disabled-tests */
const { model: User } = require('@pubsweet/model-user')
const { model: File } = require('ncbi-data-model/src/file')

const { startServer } = require('pubsweet-server')
const supertest = require('supertest')

const authentication = require('pubsweet-server/src/authentication')
const dbCleaner = require('../../helpers/db_cleaner')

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

describe('BookComponent GraphQL', () => {
  let token
  let user
  let server
  // let graphqlQuery
  let graphqlUpload

  beforeAll(async () => {
    server = await startServer()
    await dbCleaner()
    user = await new User(fixtures.user).save()
    token = authentication.token.create(user)

    // graphqlQuery = (query, variables) => {
    //   const request = supertest(server)
    //   const req = request.post('/graphql').send({ query, variables })
    //   if (token) req.set('Authorization', `Bearer ${token}`)
    //   return req
    // }

    graphqlUpload = () => {
      const request = supertest(server)
      const req = request
        .post('/graphql')
        .field(
          'operations',
          JSON.stringify({
            operationName: null,
            query:
              'mutation ($files: [Upload]!) {\n  ingestWordFile(files: $files) {\n    url\n    __typename\n  }\n}\n',
            variables: { files: [] },
          }),
        )
        .field(
          'map',
          JSON.stringify({
            '0': ['variables.files.0'],
            '1': ['variables.files.1'],
          }),
        )
        .attach('0', Buffer.from('hello world'), 'hello.txt')
        .attach('1', Buffer.from('hello world1'), 'hello1.txt')
        .set('Authorization', `Bearer ${token}`)

      return req
    }
  })

  afterAll(done => {
    server.close(done)
  })

  beforeEach(async () => {
    await dbCleaner()
  })

  it('can upload a file and save it to database', async () => {
    await graphqlUpload()

    const file = await File.query()

    expect(file[0].source.toString('utf8')).toEqual('hello world')
    expect(file[1].source.toString('utf8')).toEqual('hello world1')
  })
})
