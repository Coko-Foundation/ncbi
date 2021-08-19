/* eslint-disable class-methods-use-this */
const dateFormat = require('dateformat')
const XmlBuilder = require('./xmlBuilder')
const ContribGroup = require('./contribGroup')

class TocEntry extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'toc-entry'
  }

  get children() {
    let contribgroup

    // if (this.context.settings.toc.contributors === true) {
    if (
      this.data.metadata &&
      this.data.metadata.author &&
      this.hasAuthors(this.data.metadata.author)
    ) {
      contribgroup = new ContribGroup({
        author: this.data.metadata.author,
      })

      return [contribgroup]
    }

    // }

    return []
  }

  contentHook(content) {
    let label = ''
    let navpointer = ''
    let altTitle = ''
    let subTitle = ''
    let chapterLevelDates = ''
    let sectionTitles = ''

    if (
      this.context.settings.toc.order_chapters_by === 'number' &&
      this.data.metadata.chapter_number
    ) {
      label = `<label>${this.data.metadata.chapter_number}</label>`
    }

    // We use the versionName of the Book Component not the File !
    if (this.data.convertedFile && this.data.convertedFile.length > 0) {
      navpointer = `<nav-pointer>
      <related-object document-id="${
        this.data.metadata.book_component_id || ''
      }" document-type="${this.data.componentType || ''}">
        <?xml_file ${this.data.convertedFile[0].name || ''}?>
        <?version ${this.data.versionName}?>
      </related-object>
      </nav-pointer>`
    }

    if (
      // this.context.settings.toc.allTitle === true &&
      this.data.metadata.alt_title
    ) {
      altTitle = `<subtitle content-type="alt-title">${this.data.metadata.alt_title}</subtitle>`
    }

    if (
      // this.context.settings.toc.subtitle === true &&
      this.data.metadata.sub_title
    ) {
      subTitle = `<subtitle>${this.data.metadata.sub_title}</subtitle>`
    }

    // if (this.context.settings.toc.documentHistory === true) {
    // Here we want to make sure months and days are leading zero formatted
    // if they are single digits
    chapterLevelDates = `${
      this.data.metadata.date_created
        ? `<?date-created ${dateFormat(
            this.data.metadata.date_created,
            'yyyymmdd',
          )}?>`
        : ''
    }
      ${
        this.data.metadata.date_updated
          ? `<?date-updated ${dateFormat(
              this.data.metadata.date_updated,
              'yyyymmdd',
            )}?>`
          : ''
      }`

    sectionTitles = (this.data.metadata.section_titles || []).map(
      (title, index) => {
        return `<toc-entry><title>${(title || '').replace(
          /<[^>]+>/g,
          '',
        )}</title></toc-entry>`
      },
    )

    return `
    ${label}
    <title>${this.data.title}</title>
    ${altTitle}
    ${subTitle}
    ${chapterLevelDates}
    ${content.join('')}
    ${navpointer}
    ${sectionTitles.join('')}
    `
  }

  hasAuthors(authors) {
    let exist = false

    authors.forEach(author => {
      exist =
        Object.keys(author).some(prop => author[prop] !== '') && exist === false
          ? true
          : exist
    })

    return exist
  }
}

module.exports = TocEntry
