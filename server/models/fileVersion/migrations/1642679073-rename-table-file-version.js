exports.up = async knex =>
  Promise.all([
    knex.schema.renameTable('book_component_files', 'file_versions'),
    knex.schema.table('file_versions', table => {
      table.uuid('collectionId').references('collections')
    }),
  ])
