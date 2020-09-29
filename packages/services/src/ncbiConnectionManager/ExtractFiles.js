/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
const config = require('config')
const Zip = require('adm-zip')
const NcbiService = require('./ncbiService')
const FtpAdapter = require('./ftpAdapter')

const FTP_WORD_OUTPUT_PATH = '/convert/word/out'

class ExtractFiles {
  constructor(notifications) {
    this.notifications = notifications

    // start ftp for download
    const ftpAdapter = new FtpAdapter(config)
    this.service = new NcbiService(ftpAdapter)

    this.files = {}
  }

  async start() {
    await this.downLoadFile()
    return this.files
  }

  async downLoadFile() {
    await this.service.connection()

    for (const val of this.notifications) {
      await this.service.receive(
        `tmp/${val.data.converted_files}`,
        `${FTP_WORD_OUTPUT_PATH}/${val.data.converted_files}`,
      )
      await this.unzipFile(`tmp/${val.data.converted_files}`, val.data.job_id)
    }

    await this.service.close()
  }

  async unzipFile(file, jobId) {
    const zip = new Zip(file)
    this.files[jobId] = {}
    zip.getEntries().forEach(async entry => {
      const { entryName } = entry
      this.files[jobId][entryName] = zip.readFile(entry)
    })
  }
}

module.exports = ExtractFiles
