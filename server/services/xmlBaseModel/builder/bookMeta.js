/* eslint-disable class-methods-use-this */
const XmlBuilder = require('./xmlBuilder')
const ContribGroup = require('./contribGroup')
const BookTitleGroup = require('./bookTitleGroup')
const PubDate = require('./pubDate')
const Publisher = require('./publisher')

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

    if (
      this.data.metadata &&
      this.data.metadata.author &&
      ContribGroup.hasAuthors(this.data.metadata.author)
    ) {
      contribGroup = new ContribGroup({
        author: this.data.metadata.author,
        editor: this.data.metadata.editor,
      })
    }

    if (this.data.title) {
      bookTitleGroup = new BookTitleGroup(this.data)
    }

    if (this.data.metadata) {
      if (
        this.data.metadata.pubDate &&
        this.data.metadata.pubDate.dateType === 'pubr'
      ) {
        pubDateStart = new PubDate({
          pubDate: {
            ...this.data.metadata.pubDate,
            date: {
              ...this.data.metadata.pubDate.date,
              year: this.data.metadata.pubDate.dateRange.startYear,
            },
          },
        })

        // Actually, we can have a range where only the start year is defined

        if (this.data.metadata.pubDate.dateRange.endYear) {
          pubDateEnd = new PubDate({
            pubDate: {
              ...this.data.metadata.pubDate,
              date: {
                ...this.data.metadata.pubDate.date,
                year: this.data.metadata.pubDate.dateRange.endYear,
              },
            },
          })
        }
      } else if (
        this.data.metadata.pubDate &&
        this.data.metadata.pubDate.dateType === 'pub'
      ) {
        pubDateStart = new PubDate({
          pubDate: this.data.metadata.pubDate,
        })
      }
    }

    if (
      this.data.metadata &&
      (this.data.metadata.pub_loc !== '' || this.data.metadata.pub_name !== '')
    ) {
      publisher = new Publisher(this.data.metadata)
    }

    return [bookTitleGroup, contribGroup, pubDateStart, pubDateEnd, publisher]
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

    return `${selectChaptersPI}${authorManuscriptPI}<book-id book-id-type="pmc-domain-name">${
      this.data.domain
    }</book-id>${content.join('')}`
  }
}

module.exports = BookMeta
