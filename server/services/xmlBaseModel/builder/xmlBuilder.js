const { create, fragment } = require('xmlbuilder2')

class XmlBuilder {
  constructor(data, context) {
    this.context = context
    this.data = data

    if (this.isFragment === true) {
      this.root = fragment({ encoding: 'UTF-8' }).ele(this.mainTag)

      if (this.attributes) {
        this.root = this.root.att(this.attributes)
      }
    } else {
      this.root = create().ele(this.mainTag).att(this.attributes).dtd({
        pubID: '-//NLM//DTD BITS Book Interchange DTD v2.0 20151225//EN',
        sysID: 'BITS-book2.dtd',
      })
    }
  }

  build() {
    let content = false

    if (this.content) {
      content = this.content()
    } else {
      if (this.children && this.children.length > 0) {
        content = this.children.map(
          child => child && child.build && child.build(),
        )
      } else {
        content = []
      }

      if (this.contentHook) {
        content = this.contentHook(content)
      } else {
        content = content.join('')
      }
    }

    if (content) {
      content = this.root.ele(content).end()
    }

    content = this.root.end()
    return content
  }
}

module.exports = XmlBuilder
