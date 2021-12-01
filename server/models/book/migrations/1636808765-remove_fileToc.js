exports.up = async knex => {
  return knex.schema.table('books', table => {
    table.dropColumn('fileToc')
  })
}
