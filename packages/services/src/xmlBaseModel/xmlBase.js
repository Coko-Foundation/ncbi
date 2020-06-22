/* eslint-disable prefer-destructuring */
/* eslint-disable handle-callback-err */
/* eslint-disable no-console */
const cheerio = require('cheerio')
const fs = require('fs')

class XmlBase {
  constructor(path) {
    this.path = path
    return this.parseXml()
  }

  parseXml() {
    const path = this.path
    if (fs.existsSync(path)) {
      fs.readFile(path, (err, data) => {
        this.xmlObject = cheerio.load(data)
        this.loadFromSchema()
        return this.model
      })
    } else {
      this.xmlObject = cheerio.load(path, { xml: true })
      this.loadFromSchema()
    }
    return this.model
  }

  loadFromSchema() {
    const schema = this.OverwriteSchema
      ? this.schema()
      : Object.assign(this.rootSchema(), this.schema() || {})

    this.fields = Object.keys(schema)
    this.model = {}
    this.fields.forEach(field => {
      const { path } = schema[field]
      let value = {}
      if (path.type === 'attribute') {
        value = this.xmlObject(path.location).attr(path.name || field)
      } else if (path.type === 'xmlObject') {
        value = this.xmlObject(path.location).html()
      } else if (path.type === 'content') {
        value = this.xmlObject(path.location).html()
      }

      this.model[field] = this[field] ? this[field](value) : value
    })
  }

  rootSchema() {
    return {
      id: {
        path: {
          location: this.root,
          type: 'attribute',
        },
      },
      type: {
        path: {
          location: this.root,
          name: `${this.root}-type`,
          type: 'attribute',
        },
      },
    }
  }
}

module.exports = XmlBase
