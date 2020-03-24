// const path = require('path')

// const pathToApi = path.resolve(__dirname, '..', '..')
// process.env.NODE_CONFIG = `{"pubsweet":{
//     "components":[
//       "@pubsweet/model-user",
//       "@pubsweet/model-team",
//       "ncbi-data-model",
//       "${pathToApi}",
//     ]
//   }}`
const {
  models: [{ model: Team }],
} = require('@pubsweet/model-team')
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

describe.skip('Ncbi registration GraphQL', () => {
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

  it('can register as unverified to an organisation', async () => {
    const organisation1 = await new Organisation({
      email: 'org@test.org',
      name: 'org1',
    }).save()

    const organisation2 = await new Organisation({
      email: 'org2@test.org',
      name: 'org2',
    }).save()

    const { body } = await graphqlQuery(
      `mutation($input: NcbiUserInput) {
        createNcbiUser(input: $input) {
          id
          type
          username
          email
        }
      }`,
      {
        input: {
          email: 'test1@test.com',
          givenName: 'test1 test',
          organisations: [organisation1.id, organisation2.id],
          password: '123456789',
          surname: 'test',
          username: 'test1',
        },
      },
    )

    const { teams } = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })

    teams.map(team => {
      if (team.role === 'unverified') {
        team.members.map(member =>
          expect(body.data.createNcbiUser.id).toBe(member.userId),
        )
      }
      return team
    })

    const unverifedUser = await User.query().findById(
      body.data.createNcbiUser.id,
    )

    expect(unverifedUser).toMatchObject({
      enable: false,
      verified: false,
    })
  })

  it('can be verified / accepted by an organisation', async () => {
    const organisation1 = await new Organisation({
      email: 'org@test.org',
      name: 'org1',
    }).save()

    const organisation2 = await new Organisation({
      email: 'org2@test.org',
      name: 'org2',
    }).save()

    const { body } = graphqlQuery(
      `mutation($input: NcbiUserInput) {
        createNcbiUser(input: $input) {
          id
          type
          username
          email
        }
      }`,
      {
        input: {
          email: 'test1@test.com',
          givenName: 'test1 test',
          organisations: [organisation1.id, organisation2.id],
          password: '123456789',
          surname: 'test',
          username: 'test1',
        },
      },
    )

    await graphqlQuery(
      `mutation(id: ID!) {
        verifyUser(id: $id) {
          id
          type
          username
          email
        }
      }`,
      {
        id: body.data.createNcbiUser.id,
      },
    )

    const { teams } = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })

    teams.map(team => {
      if (team.role === 'verified') {
        team.members.map(member =>
          expect(body.data.createNcbiUser.id).toBe(member.userId),
        )
      }
      return team
    })
  })

  // it('can be rejected by an organisation', async () => {
  //   const otherUser = await new User(fixtures.otherUser).save()
  //   const otherUser1 = await new User(fixtures.otherUser1).save()

  //   const input = {
  //     email: 'org@test.org',
  //     name: 'testorg',
  //     users: [otherUser.id, otherUser1.id],
  //   }

  //   const { body } = await graphqlQuery(
  //     `mutation($input: CreateOrganisationInput!) {
  //         createOrganisation(input: $input) {
  //             id
  //             name
  //             email
  //           }
  //         }`,
  //     {
  //       input: {
  //         ...input,
  //       },
  //     },
  //   )

  //   expect(body).toEqual({
  //     data: {
  //       createOrganisation: {
  //         email: input.email,
  //         id: expect.any(String),
  //         name: input.name,
  //       },
  //     },
  //   })

  //   const service = new OrganisationService({
  //     id: body.data.createOrganisation.id,
  //   })
  //   const org = await service.getWithTeamsAndUsers()

  //   expect(org.teams[0].members).toHaveLength(2)
  // })

  // it('can disable a user', async () => {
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
  //         updateOrganisation(input: $input) {
  //             id
  //             name
  //             email
  //           }
  //         }`,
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
})
