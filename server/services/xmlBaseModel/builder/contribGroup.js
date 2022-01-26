/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
const Contrib = require('./contrib')

class ContribGroup extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'contrib-group'
  }

  get children() {
    let authors = []
    let editors = []
    let collabAuthors = []

    if (this.data.author) {
      authors = this.data.author
        .filter(el => {
          return el.surname && el.givenName
        })
        .map(
          author =>
            new Contrib(
              {
                attributes: { type: 'author' },
                user: author,
              },
              this.context,
            ),
        )
    }

    if (this.data.editor) {
      editors = this.data.editor
        .filter(el => {
          return el.surname && el.givenName
        })
        .map(
          editor =>
            new Contrib(
              {
                attributes: { type: 'editor' },
                user: editor,
              },
              this.context,
            ),
        )
    }

    if (this.data.collaborativeAuthors) {
      collabAuthors = this.data.collaborativeAuthors
        .filter(el => {
          return el.givenName
        })
        .map(
          collabAuthor =>
            new Contrib(
              {
                attributes: { type: 'author' },
                collaborativeAuthor: true,
                user: collabAuthor,
              },
              this.context,
            ),
        )
    }

    return [...authors, ...editors, ...collabAuthors]
  }

  static contribGroupData(metadata, context, editorRole) {
    let contribgroup

    if (
      metadata &&
      metadata.author &&
      ContribGroup.hasAuthors(metadata.author)
    ) {
      contribgroup = new ContribGroup(
        {
          editor: editorRole ? metadata.author : undefined,
          author: editorRole ? undefined : metadata.author,
        },
        context,
      )
    }

    return contribgroup
  }

  static hasAuthors(authors) {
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

module.exports = ContribGroup
