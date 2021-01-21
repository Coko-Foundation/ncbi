/* eslint-disable react/forbid-prop-types */
/* eslint-disable react/require-default-props */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
// import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'
import { SvgIcon, Status, Checkbox } from '../../components'

// #region styled-components
const BookComponentStyled = styled.div`
  background-color: ${props => (props.checked ? th('colorGreyLight') : 'none')};
  border-bottom: 1px solid ${th('colorGreyLight')};
  display: flex;
  min-height: 50px;
  opacity: ${props => props.opacity};
  padding-left: ${props => (props.marginChildren ? props.marginChildren : '0')};

  :hover {
    cursor: pointer;
  }
`

const Row = styled.div`
  display: flex;
  flex-grow: 1;
  margin-left: ${props => (props.secondData ? '80px' : '0')};
  text-align: left;
`

const IconWraper = styled.div`
  margin-left: 8px;
  margin-right: 8px;
`

const Column = styled.div`
  align-self: center;
  display: flex;
  flex-basis: 0;
  flex-grow: ${props => props.flexgrow};
  justify-content: flex-start;
  margin: 0px;
  margin-left: ${props => (props.inGroup ? '30px' : '0px')};
`

// #endregion

const BookRow = ({
  book,
  inGroup,
  disableCheck = false,
  check,
  unCheck,
  selectedRows = [],
  history,
}) => {
  const {
    id,
    title,
    updated,
    edition: volume,
    status,
    organisation,
    workflow,
  } = book

  let iconName = 'book'

  if (workflow === 'word') {
    iconName = 'bookWithChapters'
  }
  // todo: add other icons for other types of workflows

  return (
    <BookComponentStyled
      checked={!!(selectedRows.length && selectedRows.find(x => x.id === id))}
      marginChildren={inGroup}
    >
      <Checkbox
        checked={
          !!(selectedRows.length && selectedRows.find(x => x.id === book.id))
        }
        disabled={disableCheck}
        name="checkbox"
        onChange={isChecked => {
          if (isChecked) {
            check(book)
          } else {
            unCheck(book)
          }
        }}
      />
      <Row
        onClick={() => {
          history.push(`/organizations/${organisation.id}/bookmanager/${id}`)
        }}
      >
        <Column inGroup={inGroup}>
          <IconWraper>
            <SvgIcon name={iconName} />
          </IconWraper>
        </Column>
        <Column data-test-id="book-title" flexgrow={1}>
          {title}
        </Column>
        <Column flexgrow={1}>Publication date: {updated || '-'}</Column>
        <Column flexgrow={1}>Volume: {volume || '-'}</Column>
        <Column flexgrow={1}>
          <Status status={status} />
        </Column>
      </Row>
    </BookComponentStyled>
  )
}

// BookRow.propTypes = {
//   book: PropTypes.object,
// }

export default BookRow
