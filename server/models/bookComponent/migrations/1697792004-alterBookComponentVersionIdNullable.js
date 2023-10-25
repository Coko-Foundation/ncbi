exports.up = knex => {
  return knex.schema.table('book_component', table => {
    table.uuid('book_component_version_id').nullable().alter()
  })
}

exports.down = knex => {
  return knex.schema.table('book_component', table => {
    table.uuid('book_component_version_id').notNullable().alter()
  })
}
