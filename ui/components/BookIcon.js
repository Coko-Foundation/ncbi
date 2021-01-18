/* eslint-disable default-case */
/* eslint-disable react/prop-types */

import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

// eslint-disable-next-line no-unused-vars
import bookPath from '../../public/book-icon.png'
import booksPath from '../../public/books-icon.png'
import multiBooksPath from '../../public/multi-books-icon.png'

const Icon = styled.img`
  margin-left: 8px;
  margin-right: 8px;
  max-height: 35px;
  max-width: 35px;
  width: 25px;
`

const BookIcon = ({ book }) => {
  let type = 'collection'

  if (book?.workflow.toLowerCase() === 'word') {
    type = 'book_chapter'
  } else if (
    book?.workflow.toLowerCase() === 'pdf' &&
    book?.settings?.publishIndipendently
  ) {
    type = 'book'
  }

  let path

  switch (type) {
    case 'collection':
    case 'collections':
      path = booksPath
      break
    case 'book_chapter':
      path = multiBooksPath
      break
    case 'book':
      path = bookPath
      break
  }

  return <Icon src={path} />
}

Document.propTypes = {
  type: PropTypes.string.isRequired,
}

Document.defaultProps = {}

export default BookIcon
