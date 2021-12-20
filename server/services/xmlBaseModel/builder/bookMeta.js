/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
const ContribGroup = require('./contribGroup')
const BookTitleGroup = require('./bookTitleGroup')
const PubDate = require('./pubDate')
const Publisher = require('./publisher')
const Abstract = require('./abstract')
const Permissions = require('./permissions')

class BookMeta extends XmlBuilder {
  get isFragment() {
    return true
  }

  get mainTag() {
    return 'book-meta'
  }

  get children() {
    let contribGroup = ''
    let bookTitleGroup = ''
    let pubDateStart = ''
    let pubDateEnd = ''
    let publisher = ''
    let abstract = ''
    let permissions = ''

    if (
      this.data.metadata &&
      this.data.metadata.author &&
      ContribGroup.hasAuthors(this.data.metadata.author)
    ) {
      contribGroup = new ContribGroup(
        {
          author: this.data.metadata.author,
          editor: this.data.metadata.editor,
        },
        this.context,
      )
    }

    if (this.data.title) {
      bookTitleGroup = new BookTitleGroup(this.data, this.context)
    }

    if (this.data.metadata) {
      if (
        this.data.metadata.pubDate &&
        this.data.metadata.pubDate.dateType === 'pubr'
      ) {
        pubDateStart = new PubDate(
          {
            pubDate: {
              ...this.data.metadata.pubDate,
              date: {
                ...this.data.metadata.pubDate.date,
                year: this.data.metadata.pubDate.dateRange.startYear,
              },
            },
          },
          this.context,
        )

        // Actually, we can have a range where only the start year is defined

        if (this.data.metadata.pubDate.dateRange.endYear) {
          pubDateEnd = new PubDate(
            {
              pubDate: {
                ...this.data.metadata.pubDate,
                date: {
                  ...this.data.metadata.pubDate.date,
                  year: this.data.metadata.pubDate.dateRange.endYear,
                },
              },
            },
            this.context,
          )
        }
      } else if (
        this.data.metadata.pubDate &&
        this.data.metadata.pubDate.dateType === 'pub'
      ) {
        pubDateStart = new PubDate(
          {
            pubDate: this.data.metadata.pubDate,
          },
          this.context,
        )
      }
    }

    if (
      this.data.metadata &&
      (this.data.metadata.pub_loc !== '' || this.data.metadata.pub_name !== '')
    ) {
      publisher = new Publisher(this.data.metadata, this.context)
    }

    if (
      this.data.metadata &&
      (this.data.metadata.copyrightYear !== '' ||
        this.data.metadata.copyrightHolder !== '')
    ) {
      permissions = new Permissions(this.data, this.context)
    }

    if (
      this.data &&
      (this.data.abstract !== null || this.data.abstractTitle !== null)
    ) {
      abstract = new Abstract(this.data, this.context)
    }

    return [
      bookTitleGroup,
      contribGroup,
      pubDateStart,
      pubDateEnd,
      publisher,
      permissions,
      abstract,
    ]
  }

  contentHook(content) {
    const selectChaptersPI =
      // eslint-disable-next-line no-nested-ternary
      this.data.collection === null
        ? ''
        : this.data.settings.chapterIndependently &&
          this.data.collection.collectionType === 'funded'
        ? '<?select_chapters ?>'
        : ''

    const authorManuscriptPI =
      // eslint-disable-next-line no-nested-ternary
      this.data.collection === null
        ? ''
        : this.data.settings.chapterIndependently &&
          this.data.collection.collectionType === 'funded' &&
          this.data.workflow === 'pdf'
        ? '<?book-chapter-manuscript ?>'
        : ''

    return `${selectChaptersPI}${authorManuscriptPI}<book-id book-id-type="pmcid">${
      this.data.domain
    }</book-id>${content.join('')}`
  }
}

module.exports = BookMeta
