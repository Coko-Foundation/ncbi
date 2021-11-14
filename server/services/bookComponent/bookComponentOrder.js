/* eslint-disable no-return-await */
const { Book, BookComponent } = require('@pubsweet/models')
const _ = require('lodash')

class BookComponentOrder {
  constructor(entity) {
    this.entity = entity
    this.transaction = entity.transaction || null
  }

  keepPartPositions = bookComponentData => {
    const mapper = {}

    // eslint-disable-next-line array-callback-return
    bookComponentData.filter(item => {
      if (item.componentType === 'part')
        mapper[item.id] = bookComponentData.indexOf(item)
    })

    return mapper
  }

  // sort by whatever - if same, sort by reverse chronological
  sortByPredicateThenCreated = (data, predicateName) => {
    let predicate = predicateName

    // Find values of predicateName from UI
    // in ui/components/BookSettings.js
    // so far : 'title' (A/Z) , 'number' (Chapter number), 'manual' (User defined)

    if (predicateName === 'number') {
      predicate = 'metadata.chapter_number'
    }

    // If sort(a, b) returns a value > than 0, sort b before a.
    // If sort(a, b) returns a value < than 0, sort a before b.
    return data
      .map(x => (x.title === 'Untitled' ? { ...x, title: null } : x))
      .sort((a, b) => {
        let diff = 0

        if (!_.get(a, predicate) && _.get(b, predicate)) diff = -1
        if (_.get(a, predicate) && !_.get(b, predicate)) diff = 1
        if (!_.get(a, predicate) && !_.get(b, predicate)) diff = 0

        if (_.get(a, predicate) && _.get(b, predicate)) {
          if (predicate !== 'title') {
            diff =
              _.get(a, predicate) - _.get(b, predicate) ||
              _.get(a, predicate).localeCompare(_.get(b, predicate))
          } else {
            const bandA = _.get(a, predicate)
              .replace(/<[^>]*>?/gm, '')
              .toUpperCase()

            const bandB = _.get(b, predicate)
              .replace(/<[^>]*>?/gm, '')
              .toUpperCase()

            diff = bandA.localeCompare(bandB)
          }
        }

        if (diff !== 0) return diff
        return new Date(b.created) - new Date(a.created)
      })
      .map(x => (x.title === null ? { ...x, title: 'Untitled' } : x))
  }

  // main function: remove parts, sort, reinsert parts at same position
  sortOrOrder = (data, predicate) => {
    const partPositions = this.keepPartPositions(data)
    const listWithoutParts = data.filter(item => item.componentType !== 'part')

    const sortedList = this.sortByPredicateThenCreated(
      listWithoutParts,
      predicate,
    )

    _.keys(partPositions).forEach(partId => {
      const partPosition = partPositions[partId]
      const part = data.find(i => i.id === partId)

      // recursion!
      if (part.bookComponents && part.bookComponents.length) {
        const partComponentsObj = data.filter(x =>
          part.bookComponents.includes(x.id),
        )

        part.bookComponents = this.sortOrOrder(partComponentsObj, predicate)
      }

      sortedList.splice(partPosition, 0, part)
    })

    return sortedList
  }

  async orderBy(orderBy = null) {
    let order = orderBy

    if (!order) {
      const book = await Book.query(this.transaction).findOne({
        id: this.entity.baseModel.bookId,
      })

      order = (book.settings.toc || {}).order_chapters_by || 'manual'
    }

    let bookComponents = await BookComponent.query(this.transaction).whereIn(
      'id',
      this.entity.baseModel.bookComponents,
    )

    const sorderdBC = this.entity.baseModel.bookComponents

    bookComponents.sort((x, y) => {
      const xkey = sorderdBC.indexOf(x.id)
      const ykey = sorderdBC.indexOf(y.id)
      return xkey - ykey
    })

    if (order !== 'manual')
      bookComponents = await this.sortOrOrder(bookComponents, order)

    return await this.entity.baseModel.constructor
      .query(this.transaction)
      .patch({
        bookComponents: bookComponents.map(bc => bc.id),
      })
      .findOne({ id: this.entity.baseModel.id })
  }
}

module.exports = BookComponentOrder
