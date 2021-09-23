/* eslint-disable camelcase */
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
  background-color: ${props =>
    props.checked ? th('colorTextPlaceholder') : 'none'};
  border-bottom: 1px solid ${th('colorTextPlaceholder')};
  display: flex;
  min-height: 50px;
  opacity: ${props => props.opacity};
  padding-left: ${props => (props.marginChildren ? props.marginChildren : '0')};

  :hover {
    cursor: pointer;
  }
`

const IconWraper = styled.div`
  margin-left: 8px;
  margin-right: 8px;
`

const ElementValue = styled.span`
  min-width: 100px;
`

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  margin-left: ${props => (props.secondData ? '80px' : '0')};
  text-align: left;
  width: 100%;
`

const Column = styled.div`
  align-self: center;
  display: flex;
  flex: 0 0 auto;
  justify-content: flex-start;
  margin: 0px;
  margin-left: ${props => (props.inGroup ? '30px' : '0px')};
  padding-right: 24px;

  b {
    padding-right: 4px;
  }
`

const ColumnTitle = styled.div`
  align-self: center;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-start;
  margin: 0px;
  margin-left: ${props => (props.inGroup ? '30px' : '0px')};

  span {
    color: grey;
    font-size: small;
  }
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
    edition: volume,
    status,
    organisation,
    workflow,
    metadata: { pub_date },
  } = book

  let iconName = 'book'
  let isChecked = !!(selectedRows.length && selectedRows.find(x => x.id === id))

  if (workflow === 'word') {
    iconName = 'bookWithChapters'
  }
  // todo: add other icons for other types of workflows

  return (
    <BookComponentStyled checked={isChecked} marginChildren={inGroup}>
      <Checkbox
        checked={isChecked}
        disabled={disableCheck}
        name="checkbox"
        onClick={e => {
          if (isChecked) {
            unCheck(book)
          } else {
            check(book)
          }

          isChecked = !e.target.checked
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
        <ColumnTitle data-test-id="book-title">
          <div>
            <strong> {title}</strong>
            <u>{volume}</u>
          </div>
          <span> {organisation?.name}</span>
        </ColumnTitle>

        <Column>
          <b>Publication date:</b>{' '}
          <ElementValue>{pub_date || '-'}</ElementValue>
        </Column>
        <Column>
          <b>Volume:</b> <ElementValue>{volume || '-'}</ElementValue>
        </Column>
        <Column>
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
