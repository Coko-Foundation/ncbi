/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/react-hooks'
import { Accordion } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { groupBy, cloneDeep } from 'lodash'

import BookComponentRow from './Book/BookComponentRow'
import query from './graphql'
import useMenu from './../../common/useMenu'
import {
  BookMetadata,
  BookSettings,
  BookTeams,
  BookUpload,
  BookTOC,
} from './Book/Modals'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`
const Header = styled.div`
  display: flex;
  flex-direction: row;
  align-content: space-between;
  justify-content: space-between;
`
const Title = styled.div`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeHeading5')};
  line-height: 52px;
`
const Line = styled.div`
  height: 1px;
  border: 1px solid ${lighten('colorPrimary', 0.8)};
`

const Column = styled.div`
  flex: 0 0 ${props => props.width || '100px'};
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
`

const ColumnTitle = styled.div`
  flex: 1 1;
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
`

const Row = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  > .header {
    align-content: left;
    font-weight: 900;
  }
  margin-left: 10px;
  height: ${props => props.height || '40px'};
`

const arrayMove = (arr, oldIndex, newIndex) => {
  if (newIndex >= arr.length) {
    let k = newIndex - arr.length + 1
    while (k--) {
      arr.push(undefined)
    }
  }
  arr.splice(newIndex, 0, arr.splice(oldIndex, 1)[0])
  return arr
}

const Divisions = [
  {
    label: 'Front',
    value: 'frontMatter',
  },
  {
    label: 'Body',
    value: 'body',
  },
  {
    label: 'Back',
    value: 'backMatter',
  },
]

const BookManagerPage = ({
  history,
  match: {
    params: { bookId },
  },
}) => {
  const [bookComponentsOrder, setOrder] = useState([])
  Divisions.map(div => {
    div.state = useState([])
    return div
  })
  const { data } = useQuery(query.GET_BOOK_USERS, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  const [updateBookComponentOrder] = useMutation(
    query.UPDATE_BOOK_COMPONENT_ORDER,
  )

  const setPageMenu = useMenu()
  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <BookUpload book={data && data.getBook} />,
            <BookMetadata book={data && data.getBook} />,
            <BookSettings book={data && data.getBook} />,
            <BookTeams book={data && data.getBook} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
      let bookComponents = []
      Divisions.map(div => {
        cloneDeep(data.getBook.divisions).forEach(division => {
          if (div.value === division.label) {
            div.id = division.id
            bookComponents = bookComponents.concat(division.bookComponents)
          }
        })
        return div
      })
      setOrder(bookComponents)
    }
  }, [JSON.stringify(data)])

  const bookComponentsOrderGrouped = groupBy(
    bookComponentsOrder,
    component => component.divisionId,
  )

  // if (loading) return null
  let count = -1
  return (
    <Root>
      <Header>
        <Title>{data && data.getBook && data.getBook.title}</Title>
        <BookTOC
          book={data && data.getBook}
          bookComponents={bookComponentsOrder}
        />
      </Header>
      {Divisions.map(section => {
        const sectionData = bookComponentsOrderGrouped[section.id] || []
        return [
          <Accordion label={section.label} startExpanded>
            <Row height="40px">
              <ColumnTitle className="header">TITLE</ColumnTitle>
              <Column className="header">VERSION</Column>
              <Column className="header" width="150px">
                LAST PUBLISHED
              </Column>
              <Column className="header">STATUS </Column>
              <Column className="header" width="200px">
                LAST UPDATED
              </Column>
            </Row>
            {sectionData.map((item, index) => {
              count += 1

              return (
                <BookComponentRow
                  bookComponentsOrder={bookComponentsOrder}
                  createPlaceholder={(index, item) => {
                    const newArray = [...item.bookComponentsOrder]
                    if (section.value !== item.group) {
                      newArray[item.index].divisionId = section.id
                    }

                    arrayMove(newArray, item.index, index)
                    setOrder([...newArray])
                  }}
                  endDrop={(itm, isDropped) => {
                    const divisionsWitBookComponents = groupBy(
                      itm.bookComponentsOrder,
                      component => component.divisionId,
                    )

                    updateBookComponentOrder({
                      variables: {
                        bookComponentId: itm.row.id,
                        bookComponentOrder: divisionsWitBookComponents[
                          itm.row.divisionId
                        ].map(order => order.id),
                        nextDivisionId: itm.row.divisionId,
                        prevDivisionId: itm.originalPlace.divisionId,
                      },
                    })
                  }}
                  group={section.value}
                  id={item.id}
                  index={count}
                  key={`${item.id}-${section.value}`}
                  moveItem={(index, item) => {}}
                  onRowClick={() => {
                    const bookComponentUrl = `/bookmanager/${bookId}/${item.id}`
                    history.push(bookComponentUrl)
                  }}
                  row={item}
                />
              )
            })}
          </Accordion>,
          <Line />,
        ]
      })}
    </Root>
  )
}

export default props => (
  <DndProvider backend={HTML5Backend}>
    <BookManagerPage {...props} />
  </DndProvider>
)

// const divisionId = null
// const countItem = itm.index
// const position = ''
// let divisionId = null
// let countItem = itm.index
// Divisions.map(div => {
//   cloneDeep(data.getBook.divisions).forEach(division => {
//     if (div.value === division.label) {
//       division.bookComponents = division.bookComponents.filter(
//         bookComponent => bookComponent.id !== itm.row.id,
//       )
//       if (
//         countItem <= division.bookComponents.length &&
//         !divisionId
//       ) {
//         position = countItem
//         divisionId = division.id
//       } else {
//         countItem -= division.bookComponents.length
//       }
//     }
//   })
//   return div
// })
