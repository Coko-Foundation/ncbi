const { create, fragment } = require('xmlbuilder2')

class XmlBuilder {
  constructor(data) {
    this.data = data
    if (this.isFragment === true) {
      this.root = fragment({ encoding: 'UTF-8' }).ele(this.mainTag)
      if (this.attributes) {
        this.root = this.root.att(this.attributes)
      }
    } else {
      this.root = create()
        .ele(this.mainTag)
        .att(this.attributes)
        .dtd({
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
      content = this.children.map(child => child.build())
      if (this.contentHook) {
        content = this.contentHook(content)
      } else {
        content = content.join('')
      }
    }

    if (content) {
      content = this.root.ele(content).end({ prettyPrint: true })
    }
    content = this.root.end({ prettyPrint: true })

    return content
  }
}

module.exports = XmlBuilder
