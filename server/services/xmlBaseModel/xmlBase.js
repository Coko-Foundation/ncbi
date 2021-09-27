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
      const [node, attribute] = location.split(':')

      if (attribute) {
        value = this.xmlObject(node).attr(attribute)
      } else if (path.children) {
        value = this.xmlObject(node)
          .children()
          .filter((i, el) => el.name.includes(path.children))
      } else {
        value = this.xmlObject(node).html()
      }

      this.model[field] = this[field] ? this[field](value) : value
    })
  }

  chooseExistingPath(path) {
    if (isArray(path.location)) {
      let found = null

      path.location.forEach(loc => {
        const [node, attribute] = loc.split(':')

        if (this.xmlObject('*').is(node)) {
          if (attribute) {
            if (!!this.xmlObject(node).attr(attribute) && !found) {
              found = loc
            }
          } else if (!found) {
            found = loc
          }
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
          location: `${this.root}:id`,
        },
      },
    }
  }
}

module.exports = XmlBase
