/* eslint-disable handle-callback-err */
/* eslint-disable no-console */
const cheerio = require('cheerio')
const isArray = require('lodash/isArray')
const fs = require('fs')

class XmlBase {
  constructor(path) {
    this.path = path
    this.cheerio = cheerio
    return this.parseXml()
  }

  parseXml() {
    const { path } = this

    if (fs.existsSync(path)) {
      fs.readFile(path, (err, data) => {
        this.xmlObject = cheerio.load(data, { xml: true })

        this.root = this.xmlObject('*').get(0)
          ? this.xmlObject('*').get(0).tagName
          : this.xmlObject('*').get(0)

        this.loadFromSchema()
        return this.model
      })
    } else {
      this.xmlObject = cheerio.load(path, { xml: true })

      this.root = this.xmlObject('*').get(0)
        ? this.xmlObject('*').get(0).tagName
        : this.xmlObject('*').get(0)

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

      const location = this.chooseExistingPath(path)

      if (path.type === 'attribute') {
        value = this.xmlObject(location).attr(path.name || field)
      } else if (path.children) {
        value = this.xmlObject(location)
          .children()
          .filter((i, el) => el.name.includes(path.children))
      } else {
        value = this.xmlObject(location).html()
      }

      this.model[field] = this[field] ? this[field](value) : value
    })
  }

  chooseExistingPath(path) {
    if (isArray(path.location)) {
      let found = null

      path.location.forEach(loc => {
        if (this.xmlObject('*').is(loc) && !found) {
          found = loc
        }
      })

      return found || path.location[0]
    }

    return path.location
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
