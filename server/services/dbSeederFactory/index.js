const { db } = require('@coko/server')

// eslint-disable-next-line import/no-extraneous-dependencies
const { ref, default: DbSeeder } = require('rs-db-seeder')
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
    id: 'channel',
    tableName: 'channels',
    dataProvider: data => ({
      name: faker.random.alpha({ count: 10 }),
      ...data,
    }),
  })

  return seeder
}

module.exports = addSeedFactory
