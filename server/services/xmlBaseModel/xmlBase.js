/* eslint-disable prefer-destructuring */
/* eslint-disable handle-callback-err */
/* eslint-disable no-console */
const cheerio = require('cheerio')
const fs = require('fs')

class XmlBase {
  constructor(path) {
    this.path = path
    this.cheerio = cheerio
    return this.parseXml()
  }

  parseXml() {
    const path = this.path
    if (fs.existsSync(path)) {
      fs.readFile(path, (err, data) => {
        this.xmlObject = cheerio.load(data, { xml: true })
        this.root = this.xmlObject('*').get(0).tagName
        this.loadFromSchema()
        return this.model
      })
    } else {
      this.xmlObject = cheerio.load(path, { xml: true })
      this.root = this.xmlObject('*').get(0).tagName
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
      } else if (path.children) {
        value = this.xmlObject(path.location)
          .children()
          .filter((i, el) => el.name.includes(path.children))
      } else {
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
          name: `content-type`,
          type: 'attribute',
        },
      },
    }
  }

  // type(value) {
  //   if (this.root === 'book-app' || this.root === 'book-part') {
  //     return value
  //   }

  //   return this.root
  // }
}

module.exports = XmlBase
