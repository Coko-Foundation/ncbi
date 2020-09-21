/* eslint-disable default-case */
/* eslint-disable react/prop-types */
import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import bookPath from '../../../client/public/book-icon.png'
import booksPath from '../../../client/public/books-icon.png'
import multiBooksPath from '../../../client/public/multi-books-icon.png'

const Icon = styled.img`
  max-width: 35px;
  max-height: 35px;
  margin-right: 8px;
  margin-left: 8px;
`
const BookIcon = ({ book }) => {
  let type = 'collection'

  if (book.workflow === 'Word') {
    type = 'book_chapter'
  } else if (book.workflow === 'Pdf' && book.setting.publishIndipendently) {
    type = 'book'
  }

  let path
  switch (type) {
    case 'collection':
    case 'collections':
      path = bookPath
      break
    case 'book_chapter':
      path = multiBooksPath
      break
    case 'book':
      path = booksPath
      break
  }

  return <Icon src={path} />
}
Document.propTypes = {
  type: PropTypes.string.isRequired,
}
Document.defaultProps = {}
export default BookIcon
