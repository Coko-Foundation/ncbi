exports.up = async knex => {
  return knex.schema.table('users', table => {
    table.dropColumn('admin')
  })
}
