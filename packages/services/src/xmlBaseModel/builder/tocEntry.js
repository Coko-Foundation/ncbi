/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')

class TocEntry extends XmlBuilder {
  get isFragment() {
    return true
  }
  get mainTag() {
    return 'toc-entry'
  }

  content() {
    let label = ''
    if (this.context.settings.toc.order_chapters_by === 'number') {
      label = `<label>${this.data.metadata.chapter_number}</label>`
    }

    return `
    ${label}
    <title>${this.data.title}</title>
    ${
      this.data.metadata.date_created
        ? `<?date-created ${this.data.metadata.date_created.replace(
            /-/g,
            '',
          )}?>`
        : ''
    }
    ${
      this.data.metadata.date_updated
        ? `<?date-updated ${this.data.metadata.date_updated.replace(
            /-/g,
            '',
          )}?>`
        : ''
    }
    <nav-pointer>
      <related-object document-id="${this.data.metadata.book_component_id ||
        ''}" document-type="${this.data.componentType || ''}">
        <?xml_file ${this.data.latestBookComponentVersion.files.find(
          f => f.category === 'converted',
        ).name || ''}?>
        <?version ${this.data.latestBookComponentVersion.versionName}?>
      </related-object>
    </nav-pointer>`
  }
}

module.exports = TocEntry
