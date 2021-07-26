/* eslint-disable no-nested-ternary */
/* eslint-disable class-methods-use-this */
const { flatten, map, groupBy } = require('lodash')
const XmlBuilder = require('./xmlBuilder')
const TocEntry = require('./tocEntry')
const TitleGroup = require('./titleGroup')

const ContentType = {
  backMatter: 'back-matter',
  body: 'book-body',
  frontMatter: 'front-matter',
}

class TocDiv extends XmlBuilder {
  get mainTag() {
    return 'toc-div'
  }

  get isFragment() {
    return true
  }

  get attributes() {
    let attrs = {}

    this.data.attributes.forEach(attr => {
      if (attr['content-type']) {
        attrs['content-type'] = ContentType[attr['content-type']]
      } else {
        attrs = Object.assign(attrs, attr)
      }
    })

    return attrs
  }

  get children() {
    if (this.data.group === 'alpha-index') {
      return this.groupEntriesByFirstLetter(this.data.tocEntries).map(
        entry =>
          new TocDiv(
            {
              attributes: [{ 'specific-use': 'alpha-index' }],
              title: entry.index,
              tocEntries: entry.data,
            },
            this.context,
          ),
      )
    }

    const entries = this.data.tocEntries.map(toc => {
      const tocEntry = new TocEntry(toc, this.context)
      return tocEntry
    })

    const titleGroup = []

    if (this.data.title) {
      titleGroup.push(new TitleGroup({ title: this.data.title }, this.context))
    }

    return flatten(titleGroup.concat(entries))
  }

  groupEntriesByFirstLetter(data) {
    return map(
      groupBy(data, bc =>
        bc.title
          .replace(/<[^>]*>?/gm, '')
          .toUpperCase()
          .charAt(0),
      ),
      (value, key) => ({
        data: value,
        index: key,
      }),
    ).sort((a, b) => (a.index < b.index ? -1 : a.index > b.index ? 1 : 0))
  }
}

module.exports = TocDiv
