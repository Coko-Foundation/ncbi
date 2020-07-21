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
    return `
    <title>${this.data.title}</title>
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
