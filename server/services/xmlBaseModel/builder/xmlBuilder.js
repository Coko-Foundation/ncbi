const { create, fragment } = require('xmlbuilder2')

class XmlBuilder {
  constructor(data, context) {
    this.context = context
    this.data = data

    if (this.isFragment === true) {
      const fragmentArgs = {
        encoding: 'UTF-8',
        ...this.fragmentArgs,
      }

      this.root = fragment(fragmentArgs).ele(this.mainTag)

      if (this.attributes) {
        this.root = this.root.att(this.attributes)
      }
    } else {
      this.root = create().ele(this.mainTag).att(this.attributes).dtd({
        pubID: this.context.pubID,
        sysID: this.context.sysID,
      })
    }
  }

  build() {
    let content = false

    if (this.content) {
      content = this.content()
    } else {
      content = this.children.map(
        child => (child && child.build && child.build()) || child,
      )

      if (this.contentHook) {
        content = this.contentHook(content)
      } else {
        content = content.join('')
      }
    }

    if (content) {
      content = this.root.ele(content).end()
      content = this.afterContent ? this.afterContent(content) : content
    }

    content = this.root.end()

    if (this.doctype) {
      content = `<!DOCTYPE ${this.doctype}>${content}`
    }

    console.log('maintag: ', this.mainTag)
    console.log('XmlBuilder.build: ', content)

    return content
  }
}

module.exports = XmlBuilder
