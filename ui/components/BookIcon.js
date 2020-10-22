/* eslint-disable react/prop-types */

import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import bookPath from '../../public/book-icon.png'
import booksPath from '../../public/books-icon.png'
import multiBooksPath from '../../public/multi-books-icon.png'

const Icon = styled.img`
  max-width: 24px;
  max-height: 24px;
`
const BookIcon = ({ type }) => {
  let path
  switch (type) {
    case 'word':
    case 'Word':
      path = bookPath
      break
    case 'pdf':
    case 'Pdf':
      path = multiBooksPath
      break
    case 'xml':
    case 'Xml':
      path = booksPath
      break
    default:
      path = bookPath
  }

  return <Icon src={path} />
}
Document.propTypes = {
  type: PropTypes.string.isRequired,
}
Document.defaultProps = {}
export default BookIcon
