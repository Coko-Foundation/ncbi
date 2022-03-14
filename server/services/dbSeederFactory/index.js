const { db } = require('@coko/server')

// eslint-disable-next-line import/no-extraneous-dependencies
const { ref, default: DbSeeder } = require('rs-db-seeder')

const {
  Book,
  BookComponent,
  Division,
  User,
  Organisation,
} = require('@pubsweet/models')

const faker = require('faker')

const KnexPgStorageWriter = require('./KnexPgStorageWriter')

const addSeedFactory = () => {
  const storage = new KnexPgStorageWriter(db)
  const seeder = new DbSeeder(storage)

  seeder.addFactory({
    id: 'user',
    tableName: User,
    dataProvider: data => {
      const surname = faker.name.lastName()
      return {
        email: faker.internet.email(),
        username: faker.internet.userName(),
        givenName: `${faker.name.firstName()} ${surname}`,
        surname,
        passwordResetToken: '',
        passwordResetTimestamp: null,
        ...data,
      }
    },
    refs: [],
  })

  seeder.addFactory({
    id: 'bookComponent',
    tableName: BookComponent,
    dataProvider: data => ({
      title: faker.name.title(),
      ...data,
    }),
    refs: [
      ref('book', 'id', 'bookId'),
      ref('division', 'id', 'divisionId'),
      ref('user', 'id', 'ownerΙd'),
    ],
  })

  seeder.addFactory({
    id: 'division',
    tableName: Division,
    dataProvider: data => ({
      label: 'body',
      ...data,
    }),
    refs: [ref('book', 'id', 'bookId')],
  })

  seeder.addFactory({
    id: 'organisation',
    tableName: Organisation,
    dataProvider: data => ({ name: faker.name.title(), ...data }),
    refs: [],
  })

  seeder.addFactory({
    id: 'book',
    tableName: Book,
    dataProvider: data => ({
      abstract: faker.lorem.text(),
      abstractTitle: faker.name.title(),
      title: faker.name.title(),
      domain: `bcms${faker.random.number()}`,
      domainId: `${faker.random.number()}`,
      ...data,
    }),
    refs: [
      ref('user', 'id', 'ownerId'),
      ref('organisation', 'id', 'organisationId'),
    ],
  })

  return seeder
}

module.exports = addSeedFactory
