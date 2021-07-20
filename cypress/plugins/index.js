/* eslint-disable no-console */
// ***********************************************************
// This example plugins/index.js can be used to load plugins
//
// You can change the location of this file or turn off loading
// the plugins file with the 'pluginsFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/plugins-guide
// ***********************************************************

// This function is called when a project is opened or re-opened (e.g. due to
// the project's config changing)

const fs = require('fs')
const util = require('util')

const {
  Mutation: uploadConvertFiles,
} = require('../../server/api/graphql/bookComponent/bookComponent.resolvers')

module.exports = (on, config) => {
  // `on` is used to hook into various events Cypress emits
  // `config` is the resolved Cypress config
  on('task', {
    async NCBI_FTP_Up({ fileUploadPath, bookId }) {
      console.log('ncni_ftp_up ')
      console.log(` File Upload path ${fileUploadPath} and book Id ${bookId} `)

      const file = fs.createReadStream(fileUploadPath)

      const f = Promise.resolve({
        stream: file,
        filename: fileUploadPath,
      })

      const fileSize = (await fs.promises.stat(fileUploadPath)).size

      const fileUpload = {
        data: f,
        fileSize,
      }

      console.log(util.inspect(fileUpload))

      // Do the upload process.
      // This will set it into 'New Upload' state
      uploadConvertFiles(fileUpload, bookId, undefined)

      // TODO submit it for a 'preview'
      // This will connect to the virtual FTP server, and upload it there.
      //

      return null
    },
  })
}
