exports.up = knex => {
  return knex.schema.table('book_component', table => {
    table.dropColumn('book_component_version_id')
  })
}

exports.down = knex => {
  return knex.schema.table('book_component', table => {
    table.integer('book_component_version_id')
  })
}
