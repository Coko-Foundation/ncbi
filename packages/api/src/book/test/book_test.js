/* eslint-disable no-shadow */
/* eslint-disable jest/no-disabled-tests */
// const {
//   models: [{ model: Team }],
// } = require('@pubsweet/model-team')
// const config = require('config')
const { model: User } = require('@pubsweet/model-user')
const { startServer } = require('pubsweet-server')
const supertest = require('supertest')
const { model: Book } = require('ncbi-data-model/src/book')
// const { BookCreateService } = require('ncbi-data-services')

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

const createBookAndOrganization = async (orgInput, bookInput, graphqlQuery) => {
  const organisation = await createOrganization(orgInput, graphqlQuery)
  const book = await createBook(
    {
      ...bookInput,
      organisationId: organisation.id,
    },
    graphqlQuery,
  )

  return { book, organisation }
}

const createOrganization = async (input, graphqlQuery) => {
  const { body } = await graphqlQuery(
    `mutation($input: CreateOrganisationInput!) {
        createOrganisation(input: $input) {
          id
          name
          email
        }
      }`,
    {
      input: {
        ...input,
      },
    },
  )
  return body.data.createOrganisation
}

const createBook = async (input, graphqlQuery) => {
  const { body } = await graphqlQuery(
    `mutation($input: CreateBookInput!) {
          createBook(input: $input) {
            id
            organisation {
              id
              name
            }
            updated
            title
            workflow
            status
            settings {
              chapterIndependently
              multiplePublishedVersions
              publishPdfDownload
              completeBook
              eachChapter
            }
          }
        }`,
    {
      input,
    },
  )

  return body
}

module.exports = {
  createBook,
  createBookAndOrganization,
  createOrganization,
}

describe.skip('Book GraphQL', () => {
  let token
  let user
  let server
  let graphqlQuery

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
  })

  afterAll(done => {
    server.close(done)
  })

  beforeEach(async () => {
    await dbCleaner()
  })

  it('can get Books', async () => {
    const input = {
      email: 'org@test.org',
      name: 'testorg',
    }
    const organisation = await createOrganization(input, graphqlQuery)

    await new Book({
      organisationId: organisation.id,
      title: 'testorg',
    }).save()

    await new Book({
      organisationId: organisation.id,
      title: 'testorg1',
    }).save()

    const { body } = await graphqlQuery(
      `query ($input: SearchModelInput)
        { getBooks(input: $input) {
          metadata {
            total
            skip
            take
          }
          results {
            id
            title
          }
        }
      }`,
      {
        input: {
          skip: 0,
          take: 20,
        },
      },
    )

    expect(body.data.getBooks.results).toHaveLength(2)
  })

  it('can create a book', async () => {
    const input = {
      email: 'org@test.org',
      name: 'testorg',
    }

    const createInput = {
      settings: {
        chapterIndependently: false,
        completeBook: false,
        eachChapter: true,
        multiplePublishedVersions: true,
        publishPdfDownload: false,
      },
      title: 'test book',
      workflow: 'word',
    }

    const { book, organisation } = await createBookAndOrganization(
      input,
      createInput,
      graphqlQuery,
    )

    expect(book).toMatchObject({
      data: {
        createBook: Object.assign(
          {},
          { organisation: { id: organisation.id, name: input.name } },
          createInput,
        ),
      },
    })
  })

  it('can update book ', async () => {
    const input = {
      email: 'org@test.org',
      name: 'testorg',
    }

    const createInput = {
      metadata: {
        language: 'fr',
      },
      settings: {
        chapterIndependently: false,
        completeBook: false,
        eachChapter: true,
        multiplePublishedVersions: true,
        publishPdfDownload: false,
      },
      title: 'test book',
      workflow: 'word',
    }

    const metadata = {
      author: [
        {
          affiliation: 'String',
          degrees: 'String',
          email: 'String',
          givenName: 'String',
          role: 'String',
          suffix: 'String',
          surname: 'String',
        },
      ],
      bookId: 'ncbik359',
      editor: [],
      language: 'en',
      pub_date: '2020-04-15 11:57:53Z',
      pub_loc: 'l',
      pub_name: 'Z',
    }

    const { settings } = createInput

    const updateFields = {
      abstract: 'my abstract',
      edition: '0',
      metadata,
      settings,
      title: 'test book update',
    }

    const { book } = await createBookAndOrganization(
      input,
      createInput,
      graphqlQuery,
    )
    const { body } = await graphqlQuery(
      `mutation ($id: ID!, $input: UpdateInput)
        {
          updateBook(id: $id, input: $input) {
            id
            title
            abstract
            edition
            settings {
              chapterIndependently
              completeBook
              eachChapter
              multiplePublishedVersions
              publishPdfDownload
            }
            metadata {
              author {
                affiliation
                degrees
                email
                givenName
                role
                suffix
                surname
              }
              bookId
              editor {
                affiliation
                degrees
                email
                givenName
                role
                suffix
                surname
              }
              language
              pub_date
              pub_loc
              pub_name
            }
        }
      }`,
      {
        id: book.data.createBook.id,
        input: updateFields,
      },
    )

    expect(body).toMatchObject({
      data: {
        updateBook: Object.assign({}, { metadata }, updateFields),
      },
    })
  })

  it('can delete a book', async () => {
    const input = {
      email: 'org@test.org',
      name: 'testorg',
    }

    const createInput = {
      settings: {
        chapterIndependently: false,
        completeBook: false,
        eachChapter: true,
        multiplePublishedVersions: true,
        publishPdfDownload: false,
      },
      title: 'test book',
      workflow: 'word',
    }

    const { book, organisation } = await createBookAndOrganization(
      input,
      createInput,
      graphqlQuery,
    )

    const {
      data: { createBook: book1 },
    } = await createBook(
      {
        ...createInput,
        organisationId: organisation.id,
        title: 'test book 1',
      },
      graphqlQuery,
    )

    const { body } = await graphqlQuery(
      `mutation($id: [ID]) {
          deleteBook(id: $id)
        }`,
      { id: [book1.id, book.data.createBook.id] },
      token,
    )

    expect(body).toEqual({
      data: { deleteBook: [book1.id, book.data.createBook.id] },
    })
  })
})
