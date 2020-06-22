/* eslint-disable prefer-destructuring */
/* eslint-disable handle-callback-err */
/* eslint-disable no-console */
const fs = require('fs')
const { parseString, Parser, Builder } = require('xml2js')
const isArray = require('lodash/isArray')
const cloneDeep = require('lodash/cloneDeep')

class XmlBase {
  constructor(path) {
    this.parseXml(path)
    this.loadFromSchema()
    return this.model
  }

  parseXml(path) {
    let root = ''
    if (fs.existsSync(path)) {
      const parser = new Parser({
        attrkey: 'attributes',
        explicitArray: false,
        trim: true,
      })
      fs.readFile(path, (err, data) => {
        parser.parseString(data, (error, result) => {
          this.xmlObject = result
        })
      })
    } else {
      parseString(
        path,
        { attrkey: 'attributes', explicitArray: false, trim: true },
        (err, result) => {
          this.xmlObject = result
        },
      )
    }

    root = Object.keys(this.xmlObject)
    this.root = root[0]
  }

  loadFromSchema() {
    const schema = this.OverwriteSchema
      ? this.schema()
      : Object.assign(this.rootSchema(), this.schema() || {})

    this.fields = Object.keys(schema)
    this.model = {}
    this.fields.forEach(field => {
      const { path } = schema[field]
      const xmlPath = path.location.split('.')

      const value = this.searchXml(
        xmlPath,
        Object.assign(path, { field }),
        this.xmlObject,
      )
      this.model[field] = this[field] ? this[field](value) : value
    })
  }

  searchXml(parts, options, object) {
    if (parts.length > 0) {
      const part = parts[0]
      if (!object[part]) return null
      if (isArray(object[part])) {
        parts.shift()
        const keepPart = cloneDeep(parts)
        let arrayElements = object[part]
        if (options.filter) {
          arrayElements = object[part].filter(options.filter)
        }
        return arrayElements.map(elem => ({
          [keepPart]: this.searchXml(
            cloneDeep(keepPart),
            options,
            cloneDeep(elem),
          ),
        }))
      }
      parts.shift()
      return this.searchXml(parts, options, object[part])
    }

    if (options.type === 'attribute') {
      const value =
        object.attributes[options.field] || object.attributes[options.name]

      return value
    } else if (options.type === 'xmlObject') {
      const builder = new Builder({
        attrkey: 'attributes',
        explicitArray: false,
        trim: true,
      })
      return builder.buildObject(object)
    } else if (options.type === 'content') {
      return object
    }
    return object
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
