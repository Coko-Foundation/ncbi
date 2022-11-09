/* eslint-disable class-methods-use-this */
const XmlBase = require('./xmlBase')

class Section extends XmlBase {
  constructor(path, id, label) {
    const xml = super(path)
    this.id = id
    this.label = label
    return xml
  }

  get OverwriteSchema() {
    return true
  }

  validate(value) {
    if (
      value.name === 'sec' &&
      (value.attributes['sec-type'] === 'figs-and-tables' ||
        value.attributes['sec-type'] === 'link-group')
    ) {
      return false
    }

    return true
  }

  schema() {
    return {
      id: {
        path: {
          location: `sec:id`,
        },
      },
      label: {
        path: {
          location: `label`,
        },
      },
      p: {
        path: {
          location: `p`,
        },
      },
      title: {
        path: {
          location: `title`,
        },
      },
    }
  }

  title(value) {
    return this.getContent(value, 'title')
  }

  p(value) {
    return this.getContent(value, 'p')
  }

  label(value) {
    return this.getContent(value, 'label')
  }
}

module.exports = Section
