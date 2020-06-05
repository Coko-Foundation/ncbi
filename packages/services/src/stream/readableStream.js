class ReadableService {
  constructor(stream, cb) {
    this.stream = stream
    stream.on('data', cb)
  }

  setTransformStream(transformStream) {
    this.stream.pipe(transformStream)
  }
}

module.exports = ReadableService
