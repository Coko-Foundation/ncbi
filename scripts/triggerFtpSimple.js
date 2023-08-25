// const argv = require('minimist')(process.argv.slice(2))

const ftp = require('basic-ftp')
// const { useTransaction } = require('@coko/server')

// const { BookComponent } = require('@pubsweet/models')
// const PackageCollection = require('../server/services/ncbiConnectionManager/packageCollection')

// const id = argv.bookComponent || process.env.KAFKA_URL

// eslint-disable-next-line padding-line-between-statements
;

(async () => {
  const client = new ftp.Client()
  client.ftp.verbose = true

  try {
    await client.access({
      host: 'ftp-private.ncbi.nlm.nih.gov',
      user: 'coko',
      password: 'xuDqk9X3',
      // secure: true,
    })

    console.log(await client.list())
    await client.uploadFrom('README.md', 'README_FTP.md')
  } catch (err) {
    console.log(err)
  }

  client.close()
})()
