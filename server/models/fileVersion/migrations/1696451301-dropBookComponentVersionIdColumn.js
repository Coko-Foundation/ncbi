exports.up = knex => {
  return knex.schema.table('file_versions', table => {
    table.dropColumn('book_component_version_id')
  })
}

exports.down = knex => {
  return knex.schema.table('file_versions', table => {
    table.integer('book_component_version_id')
  })
}
