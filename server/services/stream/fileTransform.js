/* eslint-disable no-plusplus */
/* eslint-disable class-methods-use-this */
const { Transform } = require('stream')
const bufferFrom = require('buffer-from')

class FileTransform extends Transform {
  constructor(options) {
    super(options.streamOptions)

    this.on('finish', () => {
      if (options.finish) {
        options.finish(this.getBody())
      }
    })

    this.body = []
  }

  /* eslint-disable-next-line no-underscore-dangle */
  _transform(chunk, encoding, callback) {
    this.body.push(chunk)
    callback(null)
  }

  /* eslint-disable-next-line no-underscore-dangle */
  _flush(done) {
    done()
  }

  setWritableStream(writeStream) {
    this.writeStream = writeStream
    this.pipe(this.writeStream)
  }

  isArrayish(arr) {
    return /Array\]$/.test(Object.prototype.toString.call(arr))
  }

  isBufferish(p) {
    return (
      typeof p === 'string' ||
      this.isArrayish(p) ||
      (p && typeof p.subarray === 'function')
    )
  }

  getBody() {
    const bufs = []

    for (let i = 0; i < this.body.length; i++) {
      const p = this.body[i]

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

module.exports = FileTransform
