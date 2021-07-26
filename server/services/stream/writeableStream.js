/* eslint-disable no-plusplus */
/* eslint-disable no-new */
/* eslint-disable no-return-await */

const { Writable } = require('stream')
const bufferFrom = require('buffer-from')

class WriteableStream extends Writable {
  constructor(options) {
    super(options.streamOptions)

    this.on('finish', test => {
      if (options.finish) {
        options.finish(this.getData())
      }
    })

    this.data = []
  }

  // eslint-disable-next-line no-underscore-dangle
  _write(chunk, enc, next) {
    this.data.push(chunk)
    next()
  }

  getData() {
    const bufs = []

    for (let i = 0; i < this.data.length; i++) {
      const p = this.data[i]

      if (Buffer.isBuffer(p)) {
        bufs.push(p)
      } else if (this.isBufferish(p)) {
        bufs.push(bufferFrom(p))
      } else {
        bufs.push(bufferFrom(String(p)))
      }
    }

    return Buffer.concat(bufs)
  }
}

module.exports = WriteableStream
