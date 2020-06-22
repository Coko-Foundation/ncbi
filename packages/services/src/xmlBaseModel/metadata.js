/* eslint-disable camelcase */
/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')
const Contributor = require('./contributor')
const isArray = require('lodash/isArray')
const omit = require('lodash/omit')
const { Builder } = require('xml2js')
const sanitizeHtml = require('sanitize-html')

class Metadata extends XmlBase {
  get OverwriteSchema() {
    return true
  }

  schema() {
    return {
      abstract: {
        path: {
          location: `${this.root}.abstract`,
          type: 'content',
        },
      },
      alt_title: {
        path: {
          location: `${this.root}.title-group.alt-title`,
        },
      },
      author: {
        path: {
          location: `${this.root}.contrib-group.contrib`,
          type: 'xmlObject',
        },
      },
      date_created: {
        path: {
          filter: v => v.attributes['date-type'] === 'created',
          location: `${this.root}.pub-history.date`,
          type: 'content',
        },
      },
      date_updated: {
        path: {
          filter: v => v.attributes['date-type'] === 'updated',
          location: `${this.root}.pub-history.date`,
          type: 'content',
        },
      },
      sub_title: {
        path: {
          location: `${this.root}.title-group.sub-title`,
          type: 'content',
        },
      },
      title: {
        path: {
          location: `${this.root}.title-group.title`,
          type: 'content',
        },
      },
    }
  }

  date_created(date) {
    const value = date[0]['']
    return `${value.year}-${value.month}-${value.day}`
  }

  date_updated(date) {
    const value = date[0]['']
    return `${value.year}-${value.month}-${value.day}`
  }

  author(value) {
    if (isArray(value)) {
      return value.map(v => new Contributor(v['']))
    }
    return [new Contributor(value)]
  }

  abstract(value) {
    const builder = new Builder({
      attrkey: 'attributes',
      explicitArray: false,
      trim: true,
    })

    return sanitizeHtml(builder.buildObject(omit(value, ['attributes'])), {
      nonTextTags: ['style', 'script', 'textarea', 'option', 'title'],
    })
  }

  title(value) {
    return value ? value._ : ''
  }

  alt_title(value) {
    return value ? value._ : ''
  }

  sub_title(value) {
    return value ? value._ : ''
  }
}

module.exports = Metadata
