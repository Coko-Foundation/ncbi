exports.up = async knex =>
  Promise.all([
    knex.schema.table('users', table => {
      table.string('verificationAwardNumber')
    }),
  ])

const removeUserIndex = `
  DROP FUNCTION IF EXISTS update_search_document();
`

exports.down = knex =>
  Promise.all([
    knex.schema.dropTableIfExists('users'),
    knex.schema.raw(removeUserIndex),
  ])
