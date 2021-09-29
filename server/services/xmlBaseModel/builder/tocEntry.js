/* eslint-disable class-methods-use-this */
const dateFormat = require('dateformat')
const { flatten } = require('lodash')
const XmlBuilder = require('./xmlBuilder')
const ContribGroup = require('./contribGroup')
const TitleGroup = require('./titleGroup')

class TocEntry extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'toc-entry'
  }

  get children() {
    // Check if this is a part based toc-entry
    if (this.data.partBased === true) {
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
                author: toc.metadata.author,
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
        titleGroup.push(
          new TitleGroup({ title: this.data.title }, this.context),
        )
      }

      return flatten([titleGroup, this.data.contributors].concat(entries))
    }

    let contribgroup

    if (
      this.data.toc.metadata &&
      this.data.toc.metadata.author &&
      ContribGroup.hasAuthors(this.data.toc.metadata.author)
    ) {
      contribgroup = new ContribGroup(
        {
          author: this.data.toc.metadata.author,
        },
        this.context,
      )

      return [contribgroup]
    }

    return []
  }

  contentHook(content) {
    // Check if this is a part based toc-entry
    if (this.data.partBased === true) {
      return content.join('')
    }

    let label = ''
    let navpointer = ''
    let altTitle = ''
    let subTitle = ''
    let chapterLevelDates = ''
    let abstractTocEntry = ''
    let nestedSections = ''

    if (
      this.context.settings.toc.order_chapters_by === 'number' &&
      this.data.toc.metadata.chapter_number
    ) {
      label = `<label>${this.data.toc.metadata.chapter_number}</label>`
    }

    // We use the versionName of the Book Component not the File !
    if (this.data.toc.convertedFile && this.data.toc.convertedFile.length > 0) {
      navpointer = `<nav-pointer>
      <related-object document-id="${
        this.data.toc.metadata.book_component_id || ''
      }" document-type="${this.data.toc.componentType || ''}">
        <?xml_file ${this.data.toc.convertedFile[0].name || ''}?>
        <?version ${this.data.toc.versionName}?>
      </related-object>
      </nav-pointer>`
    }

    if (this.data.toc.metadata.alt_title) {
      altTitle = `<subtitle content-type="alt-title">${this.data.toc.metadata.alt_title}</subtitle>`
    }

    if (this.data.toc.metadata.sub_title) {
      subTitle = `<subtitle>${this.data.toc.metadata.sub_title}</subtitle>`
    }

    // Here we want to make sure months and days are leading zero formatted
    // if they are single digits
    chapterLevelDates = `${
      this.data.toc.metadata.date_created
        ? `<?date-created ${dateFormat(
            this.data.toc.metadata.date_created,
            'yyyymmdd',
          )}?>`
        : ''
    }
      ${
        this.data.toc.metadata.date_updated
          ? `<?date-updated ${dateFormat(
              this.data.toc.metadata.date_updated,
              'yyyymmdd',
            )}?>`
          : ''
      }`

    if (
      this.data.toc.metadata.abstract &&
      this.data.toc.metadata.abstract.title
    ) {
      abstractTocEntry = `<toc-entry><title>${(
        this.data.toc.metadata.abstract.title || ''
      ).replace(/<[^>]+>/g, '')}</title>
          <nav-pointer>
          <related-object document-id="${
            this.data.toc.metadata.book_component_id || ''
          }" document-type="chapter" object-id="${
        this.data.toc.metadata.abstract.id
      }" object-type="sec"/>
          </nav-pointer>
          </toc-entry>`
    }

    nestedSections = (this.data.toc.metadata.section_details || []).map(
      (sec, index) => {
        return `<toc-entry><title>${(sec[0].title || '').replace(
          /<[^>]+>/g,
          '',
        )}</title>
        <label>${sec[0].label || ''}</label>
        <nav-pointer>
        <related-object document-id="${
          this.data.toc.metadata.book_component_id || ''
        }" document-type="chapter" object-id="${sec[0].id}" object-type="sec"/>
        </nav-pointer>
        </toc-entry>`
      },
    )

    return `
    ${label}
    <title>${this.data.toc.title}</title>
    ${altTitle}
    ${subTitle}
    ${chapterLevelDates}
    ${content.join('')}
    ${navpointer}
    ${abstractTocEntry}
    ${nestedSections.join('')}
    `
  }
}

module.exports = TocEntry
