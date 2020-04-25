/* eslint-disable jest/no-disabled-tests */
const omit = require('lodash/omit')
const { model: User } = require('@pubsweet/model-user')
const { startServer } = require('pubsweet-server')
const supertest = require('supertest')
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
    givenName: 'givename2',
    password: 'password2',
    surname: 'testsurname2',
    type: 'user',
    username: 'test2',
  },
  otherUser2: {
    email: 'some3@example.com',
    givenName: 'givename3',
    password: 'password3',
    surname: 'testsurname3',
    type: 'user',
    username: 'test3',
  },
  otherUser3: {
    email: 'some4@example.com',
    givenName: 'givename4',
    password: 'password4',
    surname: 'testsurname4',
    type: 'user',
    username: 'test4',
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
    const organisation = await createOrganisation({
      email: 'org@test.org',
      name: 'testorg',
    })

    const organisation1 = await createOrganisation({
      email: 'org1@test.org',
      name: 'testorg1',
    })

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

  const verifyRejectUser = async (id, organisationId, request) => {
    const { body } = await graphqlQuery(
      `mutation($id: [ID!]!, $organisationId: ID!) {
        ${request}(id: $id, organisationId: $organisationId) {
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

    return body
  }

  const changeStatus = async (id, organisationId, status) => {
    await graphqlQuery(
      `mutation($id: [ID!]!, $organisationId: ID!, $status: Boolean!) {
          changeStatusUser(id: $id, organisationId: $organisationId, status: $status) {
                      id
                      username
                      email
                      givenName
                      surname
                    }
                  }`,
      {
        id: [id],
        organisationId,
        status,
      },
    )
  }

  const createOrganisation = async input => {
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

  it('can create user and assigned to organisation', async () => {
    const { body, organisation, organisation1 } = await createUser()

    const service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })
    const userTeam = service.teams.find(team => team.role === 'user')
    const service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })
    const userTeam1 = service1.teams.find(team => team.role === 'user')
    expect(userTeam.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })
    expect(userTeam1.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })

    expect(body).toMatchObject({
      data: {
        createNcbiUser: omit(fixtures.otherUser, ['password']),
      },
    })
  })

  it('can verify a user of an organisation', async () => {
    const { body, organisation, organisation1 } = await createUser()
    const verified = await verifyRejectUser(
      [body.data.createNcbiUser.id],
      organisation.id,
      'verifyUsers',
    )

    const service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })
    const userTeam = service.teams.find(team => team.role === 'user')

    const service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })
    const userTeam1 = service1.teams.find(team => team.role === 'user')

    expect(userTeam.members[0]).toMatchObject({
      status: 'enabled',
      userId: body.data.createNcbiUser.id,
    })
    expect(userTeam1.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })

    expect(verified).toMatchObject({
      data: {
        verifyUsers: [omit(fixtures.otherUser, ['password'])],
      },
    })
  })

  it('can reject a user of an organisation', async () => {
    const { body, organisation, organisation1 } = await createUser()
    const verified = await verifyRejectUser(
      [body.data.createNcbiUser.id],
      organisation.id,
      'rejectUsers',
    )

    const service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })
    const userTeam = service.teams.find(team => team.role === 'user')

    const service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })
    const userTeam1 = service1.teams.find(team => team.role === 'user')

    expect(userTeam.members).toHaveLength(0)
    expect(userTeam1.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })

    expect(verified).toMatchObject({
      data: {
        rejectUsers: [omit(fixtures.otherUser, ['password'])],
      },
    })
  })

  it("can reject a user and totally deleted if doesn't belong to any organisation ", async () => {
    const { body, organisation, organisation1 } = await createUser()
    const verified = await verifyRejectUser(
      [body.data.createNcbiUser.id],
      organisation.id,
      'rejectUsers',
    )

    const verified1 = await verifyRejectUser(
      [body.data.createNcbiUser.id],
      organisation1.id,
      'rejectUsers',
    )
    const service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })
    const userTeam = service.teams.find(team => team.role === 'user')

    const service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })
    const userTeam1 = service1.teams.find(team => team.role === 'user')

    expect(userTeam.members).toHaveLength(0)
    expect(userTeam1.members).toHaveLength(0)

    const users = await User.query().findById(body.data.createNcbiUser.id)
    expect(users).toBeUndefined()

    expect(verified1).toMatchObject({
      data: {
        rejectUsers: [],
      },
    })

    expect(verified).toMatchObject({
      data: {
        rejectUsers: [{ id: body.data.createNcbiUser.id }],
      },
    })
  })

  it('can change status of an user for specific organisation', async () => {
    const { body, organisation, organisation1 } = await createUser()
    await verifyRejectUser(
      [body.data.createNcbiUser.id],
      organisation.id,
      'verifyUsers',
    )

    await changeStatus(body.data.createNcbiUser.id, organisation.id, false)

    let service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })
    let userTeam = service.teams.find(team => team.role === 'user')

    let service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })
    let userTeam1 = service1.teams.find(team => team.role === 'user')

    expect(userTeam.members[0]).toMatchObject({
      status: 'disabled',
      userId: body.data.createNcbiUser.id,
    })
    expect(userTeam1.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })

    await changeStatus(body.data.createNcbiUser.id, organisation.id, true)

    service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })
    userTeam = service.teams.find(team => team.role === 'user')

    service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })
    userTeam1 = service1.teams.find(team => team.role === 'user')

    expect(userTeam.members[0]).toMatchObject({
      status: 'enabled',
      userId: body.data.createNcbiUser.id,
    })
    expect(userTeam1.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })
  })

  it('can not change status of an unverified user', async () => {
    const { body, organisation, organisation1 } = await createUser()

    await changeStatus(body.data.createNcbiUser.id, organisation.id, false)

    const service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })

    const userTeam = service.teams.find(team => team.role === 'user')

    const service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })
    const userTeam1 = service1.teams.find(team => team.role === 'user')

    expect(userTeam.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })
    expect(userTeam1.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })
  })

  it('can assign users to a team of specific organisation', async () => {
    const { body, organisation, organisation1 } = await createUser()
    await verifyRejectUser(
      [body.data.createNcbiUser.id],
      organisation.id,
      'verifyUsers',
    )
    await graphqlQuery(
      `mutation($id: [ID!]!, $organisationId: ID!, $role: String!) {
          assignUsersToTeam(id: $id, organisationId: $organisationId, role: $role) {
                          id
                          name
                        }
                      }`,
      {
        id: [body.data.createNcbiUser.id],
        organisationId: organisation.id,
        role: 'adminOrganisation',
      },
    )

    const service = await OrganisationService.getWithTeamsAndUsers({
      id: organisation.id,
    })

    const service1 = await OrganisationService.getWithTeamsAndUsers({
      id: organisation1.id,
    })

    const adminOrganisation = service.teams.find(
      team => team.role === 'adminOrganisation',
    )

    const adminOrganisation1 = service1.teams.find(
      team => team.role === 'adminOrganisation',
    )

    const unverified = service1.teams.find(team => team.role === 'user')

    expect(adminOrganisation.members[0]).toMatchObject({
      status: 'enabled',
      userId: body.data.createNcbiUser.id,
    })
    expect(adminOrganisation1.members).toHaveLength(0)
    expect(unverified.members[0]).toMatchObject({
      status: 'unverified',
      userId: body.data.createNcbiUser.id,
    })
  })
})
