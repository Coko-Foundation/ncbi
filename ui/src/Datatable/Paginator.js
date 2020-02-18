import React from 'react'
import PropTypes from 'prop-types'

import { Button } from '@pubsweet/ui'

const BetweenButton = () => (
  <Button content="..." style={{ cursor: 'default' }} />
)

const Paginator = ({ currentPage, onPageChange, range = 3, pageCount }) => {
  const renderedPages = [...Array(range * 2 + 1).keys()]
    .map(i => currentPage - range + i)
    .filter(i => i > 0 && i <= pageCount)

  const showStart = currentPage - range > 1
  const showEnd = currentPage + range < pageCount

  return (
    <Button.Group compact>
      {showStart && [
        <Button content={1} onClick={() => onPageChange(1)} />,
        <BetweenButton />,
      ]}
      {renderedPages.map(page => (
        <Button
          content={page}
          key={page}
          onClick={() => onPageChange(page)}
          primary={currentPage === page}
        />
      ))}
      {showEnd && [
        <BetweenButton />,
        <Button content={pageCount} onClick={() => onPageChange(pageCount)} />,
      ]}
    </Button.Group>
  )
}

Paginator.propTypes = {
  currentPage: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  range: PropTypes.number.isRequired,
  pageCount: PropTypes.number,
}

Paginator.defaultProps = {
  pageCount: 10,
}

export default Paginator
