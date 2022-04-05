const randomNumber = Math.floor(Math.random() * (1000 - 100 + 1)) + 100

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
    username: `generaluser${randomNumber}`,
    password: 'User123456',
    email: `generaluser${randomNumber}@test.com`,
    givenName: `name${randomNumber}`,
    surname: `surname${randomNumber}`,
  },
  testUserBookTeam: {
    username: 'generaluser123',
    password: 'User123456',
    email: 'generaluser123@test.com',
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
    name: `CypressTestOrganisation${randomNumber}`,
    email: 'cypress@testorg.com',
    abbreviatedName: `TestOrganisation${randomNumber}`,
  },
  organisation2: {
    name: `another one ${randomNumber}`,
    email: 'another@testorg.com',
    abbreviatedName: `anotherOrg${randomNumber}`,
  },
  book: {
    title: 'Cypress Test Book Title',
    organisation: 'Cypress Test Organisation',
  },
  workflows: [
    { name: 'pdf', selector: 'name="settings.pdf"' },
    { name: 'word', selector: 'name="settings.word"' },
    { name: 'xml', selector: 'name="settings.xml"' },
  ],
}

module.exports = credentials
