exports.up = async knex =>
  knex.schema.table('users', table => {
    table.string('givenName')
    table.string('surname')
    table
      .boolean('verified')
      .notNullable()
      .defaultTo(false)
    table
      .boolean('enable')
      .notNullable()
      .defaultTo(false)
  })
