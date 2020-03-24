const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')
const omit = require('lodash/omit')
const config = require('config')
const { model: User } = require('@pubsweet/model-user')
const { startServer } = require('pubsweet-server')
const supertest = require('supertest')
const { model: Organisation } = require('ncbi-data-model/src/organisation')
const { OrganisationService } = require('ncbi-data-services')

const authentication = require('pubsweet-server/src/authentication')
const dbCleaner = require('../../helpers/db_cleaner')

const fixtures = {
  otherUser: {
    email: 'some1@example.com',
    givenName: 'givename',
    password: 'password',
    surname: 'testsurname',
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

describe('Users queries for Teams GraphQL', () => {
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

  const createUser = async () => {
    const organisation = await new Organisation({
      email: 'org@test.org',
      name: 'testorg',
    }).save()
    const organisation1 = await new Organisation({
      email: 'org1@test.org',
      name: 'testorg1',
    }).save()
    const { body } = await graphqlQuery(
      `mutation($input: NcbiUserCreateInput) {
            createNcbiUser(input: $input) {
                  id
                  username
                  email
                  givenName
                  surname
                }
              }`,
      {
        input: {
          ...fixtures.otherUser,
          organisations: [organisation1.id, organisation.id],
        },
      },
    )

    return { body, organisation, organisation1 }
  }

  const verifyUser = async (id, organisationId) => {
    const { body } = await graphqlQuery(
      `mutation($id: [ID!]!, $organisationId: ID!) {
        verifyUsers(id: $id, organisationId: $organisationId) {
                  id
                  username
                  email
                  givenName
                  surname
                }
              }`,
      {
        id,
        organisationId,
      },
    )

    console.log(body)
    return body
  }

  it.skip('can create user and assigned to organisation', async () => {
    const { body, organisation, organisation1 } = await createUser()
    const service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })

    const service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })

    expect(service.teams[0].members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })
    expect(service1.teams[0].members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })

    expect(body).toMatchObject({
      data: {
        createNcbiUser: omit(fixtures.otherUser, ['password']),
      },
    })
  })

  it.skip('can verify a user of an organisation', async () => {
    const { body, organisation, organisation1 } = await createUser()
    const verified = await verifyUser(
      [body.data.createNcbiUser.id],
      organisation.id,
    )

    const service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })

    const service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })

    expect(service.teams[0].members[0]).toMatchObject({
      status: 'enabled',
      userId: body.data.createNcbiUser.id,
    })
    expect(service1.teams[0].members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })

    expect(verified).toMatchObject({
      data: {
        createNcbiUser: omit(fixtures.otherUser, ['password']),
      },
    })
  })
})
