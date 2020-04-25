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

describe('Book GraphQL', () => {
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

  const createOrganization = async input => {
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

  const createBook = async input => {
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

  it('can get Books', async () => {
    const input = {
      email: 'org@test.org',
      name: 'testorg',
    }
    const organisation = await createOrganization(input)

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
    const organisation = await createOrganization(input)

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

    const body = await createBook({
      ...createInput,
      organisationId: organisation.id,
    })

    expect(body).toMatchObject({
      data: {
        createBook: Object.assign(
          {},
          { organisation: { id: organisation.id, name: input.name } },
          createInput,
        ),
      },
    })
  })

  // it('can update organisation ', async () => {
  //   const { id } = await new Organisation({
  //     email: 'Email',
  //     name: 'Org',
  //   }).save()
  //   const input = [
  //     {
  //       email: 'OrgEmail',
  //       id,
  //       name: 'OrgName',
  //     },
  //   ]
  //   const { body } = await graphqlQuery(
  //     `mutation($input: [UpdateOrganisationInput]!) {
  //       updateOrganisation(input: $input) {
  //           id
  //           name
  //           email
  //         }
  //       }`,
  //     {
  //       input,
  //     },
  //   )

  //   expect(body).toEqual({
  //     data: {
  //       updateOrganisation: input,
  //     },
  //   })
  // })

  it('can delete a book', async () => {
    const input = {
      email: 'org@test.org',
      name: 'testorg',
    }
    const organisation = await createOrganization(input)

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

    const {
      data: { createBook: book },
    } = await createBook({
      ...createInput,
      organisationId: organisation.id,
    })

    const {
      data: { createBook: book1 },
    } = await createBook({
      ...createInput,
      organisationId: organisation.id,
      title: 'test book 1',
    })

    const { body } = await graphqlQuery(
      `mutation($id: [ID]) {
          deleteBook(id: $id)
        }`,
      { id: [book1.id, book.id] },
      token,
    )

    expect(body).toEqual({
      data: { deleteBook: [book1.id, book.id] },
    })
  })

  // it('can get organisation and users Teams', async () => {
  //   const { id } = await new Organisation({
  //     email: 'test@test.com',
  //     name: 'Test',
  //   }).save()
  //   const otherUser = await new User(fixtures.otherUser).save()
  //   const otherUser1 = await new User(fixtures.otherUser1).save()

  //   const members = [
  //     { status: 'unverified', user: { id: otherUser1.id } },
  //     { status: 'enabled', user: { id: otherUser.id } },
  //   ]

  //   await new Organisation({ name: 'other Test' }).save()

  //   await Team.query().upsertGraphAndFetch(
  //     {
  //       members,
  //       name: 'Organisation Admin',
  //       objectId: id,
  //       objectType: 'Organisation',
  //       role: 'OrganisationAdmin',
  //     },
  //     {
  //       relate: true,
  //       unrelate: true,
  //     },
  //   )

  //   const { body } = await graphqlQuery(
  //     `query ($id: ID!, $input: SearchModelInput)
  //       {
  //         getOrganisation (id: $id, input: $input) {
  //           id
  //           name
  //           email
  //           teams {
  //             id
  //             role
  //           }
  //           users {
  //             metadata {
  //               total
  //               skip
  //               take
  //             }
  //             results {
  //               id

  //             }
  //           }
  //       }
  //     }`,
  //     {
  //       id,
  //       input: {
  //         skip: 0,
  //         take: 10,
  //       },
  //     },
  //   )

  //   console.log(body)

  //   expect(body.data.getOrganisation.users.metadata.total).toBe('2')
  // })
})
