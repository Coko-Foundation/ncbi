import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import { Button as UiButton } from '@pubsweet/ui'

const Root = styled.div``

const Button = styled(UiButton)`
  min-width: 40px;
  padding: 0;
  margin: 0;
  height: 40px;
  /* display: flex; */
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  flex-grow: 0;
`

const BetweenButton = () => (
  <Button content="..." style={{ cursor: 'default' }}>
    ...
  </Button>
)

const Paginator = ({ currentPage, onPageChange, range = 3, pageCount }) => {
  const renderedPages = [...Array(range * 2 + 1).keys()]
    .map(i => currentPage - range + i)
    .filter(i => i > 0 && i <= pageCount)
  const showStart = currentPage - range > 1
  const showEnd = currentPage + range < pageCount
  return (
    <Root>
      {showStart && [
        <Button key="1" onClick={() => onPageChange(1)}>
          1
        </Button>,
        <BetweenButton />,
      ]}
      {renderedPages.map(page => (
        <Button
          key={page}
          onClick={() => onPageChange(page)}
          primary={currentPage === page}
        >
          {page}
        </Button>
      ))}
      {showEnd && [
        <BetweenButton key={pageCount} />,
        <Button onClick={() => onPageChange(pageCount)}>{pageCount}</Button>,
      ]}
    </Root>
  )
}

Paginator.propTypes = {
  currentPage: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  pageCount: PropTypes.number,
  range: PropTypes.number,
}

Paginator.defaultProps = {
  pageCount: 10,
  range: 3,
}

export default Paginator
