// const argv = require('minimist')(process.argv.slice(2))

const { useTransaction } = require('@coko/server')

// const { BookComponent } = require('@pubsweet/models')
const PackageCollection = require('../server/services/ncbiConnectionManager/packageCollectionTest')

const files = [
  '/home/tsiou/Projects/ncbi/scripts/files/codecanyon-vxGZMNhL-kyc-know-your-customer.zip',
  '/home/tsiou/Projects/ncbi/scripts/files/FileZilla_3.65.0_win64-setup.exe',
  '/home/tsiou/Projects/ncbi/scripts/files/GeoIP.conf',
  '/home/tsiou/Projects/ncbi/scripts/files/GeoLite2-Country_20230815.tar.gz',
  '/home/tsiou/Projects/ncbi/scripts/files/marcus_chap10.xml',
  '/home/tsiou/Projects/ncbi/scripts/files/vickykomi.gr_accesslog_20230811 (1).txt',
  '/home/tsiou/Projects/ncbi/scripts/files/vickykomi.gr_accesslog_20230813.txt',
  '/home/tsiou/Projects/ncbi/scripts/files/wp_kabam_db1 (1).sql',
  '/home/tsiou/Projects/ncbi/scripts/files/wp_kabam_db1 (2).sql',
]

const half = Math.ceil(files.length / 2)

const firstHalf = files.slice(0, half)

const secondHalf = files.slice(half)
// eslint-disable-next-line padding-line-between-statements
;(async () => {
  await useTransaction(async trx => {
    const iteration = await PackageCollection.sendForConversion(files)

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value
      console.log(data)
      // eslint-disable-next-line no-await-in-loop
      msg = await iteration.next()
    }
  })
})()
;(async () => {
  await useTransaction(async trx => {
    const iteration = await PackageCollection.sendForConversion(files)

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value
      console.log(data)
      // eslint-disable-next-line no-await-in-loop
      msg = await iteration.next()
    }
  })
})()

;(async () => {
  await useTransaction(async trx => {
    const iteration = await PackageCollection.sendForConversion(files)

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value
      console.log(data)
      // eslint-disable-next-line no-await-in-loop
      msg = await iteration.next()
    }
  })
})()
;(async () => {
  await useTransaction(async trx => {
    const iteration = await PackageCollection.sendForConversion(files)

    let msg = await iteration.next()

    while (!msg.done) {
      const data = msg.value
      console.log(data)
      // eslint-disable-next-line no-await-in-loop
      msg = await iteration.next()
    }
  })
})()
