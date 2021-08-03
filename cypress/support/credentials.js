const credentials = {
  admin: {
    username: 'admin',
    password: 'password',
  },
  user: {
    username: 'user',
    password: 'User123456',
    email: 'user@test.com',
    givenName: 'Peter',
    surname: 'Paul',
  },
  generalUser: {
    username: 'generaluser',
    password: 'User123456',
    email: 'generaluser@test.com',
    givenName: 'generalname',
    surname: 'generalsurname',
  },
  testUserBookTeam: {
    username: 'generaluser123',
    password: 'User123456',
    email: 'generaluser123@test.com',
    givenName: 'testUser',
    surname: 'tester',
  },
  author: {
    username: 'author',
    password: 'password',
  },
  productionEditor: {
    username: 'productionEditor',
    password: 'password',
  },
  globalProductionEditor: {
    username: 'globalProductionEditor',
    password: 'password',
  },
  copyEditor: {
    username: 'copyEditor',
    password: 'password',
  },
  organisation: {
    name: 'Cypress Test Organisation',
    email: 'cypress@testorg.com',
  },
  organisation2: {
    name: 'another one',
    email: 'another@testorg.com',
  },
  book: {
    title: 'Cypress Test Book Title',
    organisation: 'Cypress Test Organisation',
  },
}

module.exports = credentials
