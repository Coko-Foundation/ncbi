/* eslint-disable no-nested-ternary */
/* eslint-disable class-methods-use-this */
const { flatten, map, groupBy } = require('lodash')
const XmlBuilder = require('./xmlBuilder')
const TocEntry = require('./tocEntry')
const TitleGroup = require('./titleGroup')
const ContribGroup = require('./contribGroup')

const ContentType = {
  // https://jats.nlm.nih.gov/extensions/bits/tag-library/2.0/element/book-back.html
  backMatter: 'book-back',
  body: 'book-body',
  frontMatter: 'front-matter',
}

const alphaindexPI = '<?alpha-index-location?>'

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
      const alphaindexEntries = this.groupEntriesByFirstLetter(
        this.data.tocEntries,
      ).map(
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

      return alphaindexEntries
    }

    const entries = (this.data.tocEntries || []).map(toc => {
      if (toc.componentType === 'part') {
        let contribgroup = []

        if (
          toc.metadata &&
          toc.metadata.author &&
          ContribGroup.hasAuthors(toc.metadata.author)
        ) {
          contribgroup = new ContribGroup(
            {
              // Parts can ONLY have editors
              //
              editor: toc.metadata.author,
            },
            this.context,
          )
        }

        return new TocEntry(
          {
            title: toc.title,
            tocEntries: toc.secondLevel,
            contributors: contribgroup,
            partBased: true,
          },
          this.context,
        )
      }

      // Not a part , but a chapter
      const tocEntry = new TocEntry(
        {
          toc,
          tocEntries: null,
          partBased: false,
        },
        this.context,
      )

      return tocEntry
    })

    const titleGroup = []

    if (this.data.title) {
      titleGroup.push(new TitleGroup({ title: this.data.title }, this.context))
    }

    return flatten([titleGroup, this.data.contributors].concat(entries))
  }

  contentHook(content) {
    if (this.data.group === 'alpha-index') {
      return `${alphaindexPI}${content.join('')}`
    }

    return content.join('')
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
