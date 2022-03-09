const { db } = require('@coko/server')

// eslint-disable-next-line import/no-extraneous-dependencies
const { ref, default: DbSeeder } = require('rs-db-seeder')

const { BookComponent } = require('@pubsweet/models')

const faker = require('faker')

const KnexPgStorageWriter = require('./KnexPgStorageWriter')

const addSeedFactory = () => {
  const storage = new KnexPgStorageWriter(db)
  const seeder = new DbSeeder(storage)

  seeder.addFactory({
    id: 'user',
    tableName: 'users',
    dataProvider: data => ({
      name: faker.name.firstName(),
      phone: faker.phone.phoneNumber(),
      ...data,
    }),
    refs: [ref('channel')],
  })

  seeder.addFactory({
    id: 'bookComponent',
    tableName: 'book_component',
    dataProvider: data => {
      return new BookComponent({
        title: faker.name.title(),
        ...data,
      })
    },
    refs: [ref('book'), ref('division'), ref('user', 'id', 'owner_id')],
  })

  return seeder
}

module.exports = addSeedFactory
