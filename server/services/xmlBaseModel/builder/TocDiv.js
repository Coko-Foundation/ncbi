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
      const alphaindexEntries = []

      let nonPartEntries = []

      // eslint-disable-next-line array-callback-return
      this.data.tocEntries.map(entry => {
        if (entry.componentType === 'part') {
          // First, deal with all the chapters seen so far.
          this.groupEntriesByFirstLetter(nonPartEntries).map(entryInner =>
            alphaindexEntries.push(
              new TocDiv(
                {
                  // Only A-Z ordering attributes on toc-div tag for books sorted by 'title' (A-Z ordering) and not grouped into parts
                  attributes:
                    this.data.group_chapters_in_parts === false
                      ? [{ 'specific-use': 'alpha-index' }]
                      : [],
                  title: entryInner.index,
                  tocEntries: entryInner.data,
                  settings: this.data.settings,
                },
                this.context,
              ),
            ),
          )

          nonPartEntries = []

          const contribgroup = ContribGroup.contribGroupData(
            entry.metadata,
            this.context,
            true,
          )

          if (entry.secondLevel.length > 0) {
            alphaindexEntries.push(
              new TocDiv(
                {
                  attributes: [],
                  contributors: contribgroup,
                  title: entry.title,
                  tocEntries: entry.secondLevel,
                  group: this.data.group,
                  settings: this.data.settings,
                  group_chapters_in_parts: this.data.group_chapters_in_parts,
                },
                this.context,
              ),
            )
          }
        } else {
          // Accumulate chapters, until we strike a part
          nonPartEntries.push(entry)
        }
      })

      // Deal with any remaining nonPartEntries.
      this.groupEntriesByFirstLetter(nonPartEntries).map(entryInner =>
        alphaindexEntries.push(
          new TocDiv(
            {
              // Only A-Z ordering attributes on toc-div tag for books sorted by 'title' (A-Z ordering) and not grouped into parts
              attributes:
                this.data.group_chapters_in_parts === false
                  ? [{ 'specific-use': 'alpha-index' }]
                  : [],
              title: entryInner.index,
              tocEntries: entryInner.data,
              settings: this.data.settings,
            },
            this.context,
          ),
        ),
      )

      const titleGroup = []

      if (this.data.title) {
        titleGroup.push(
          new TitleGroup({ title: this.data.title }, this.context),
        )
      }

      return flatten(
        [titleGroup, this.data.contributors].concat(alphaindexEntries),
      )
    }

    // All other types of sorting, except 'alpha-index'

    const entries = (this.data.tocEntries || []).map(toc => {
      if (toc.componentType === 'part') {
        const contribgroup = ContribGroup.contribGroupData(
          toc.metadata,
          this.context,
          true,
        )

        if (toc.secondLevel.length > 0) {
          return new TocDiv(
            {
              attributes: [],
              title: toc.title,
              tocEntries: toc.secondLevel,
              contributors: contribgroup,
              settings: this.data.settings,
            },
            this.context,
          )
        }

        return null
      }

      // Not a part , but a chapter
      const tocEntry = new TocEntry(
        {
          toc,
          settings: this.data.settings,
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
    // Only A-Z ordering PIs for books sorted by 'title' (A-Z ordering) and not grouped into parts
    if (
      this.data.group === 'alpha-index' &&
      this.data.emitPI === true &&
      this.data.group_chapters_in_parts === false
    ) {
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
