/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
// eslint-disable-next-line import/no-extraneous-dependencies
import { useHistory } from 'react-router'
import styled from 'styled-components'
import { useQuery } from '@apollo/react-hooks'
import { Accordion } from '@pubsweet/ui'
import { th, lighten } from '@pubsweet/ui-toolkit'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { chunk } from 'lodash'

import Card from './Card'
import query from './graphql'
import useMenu from './../../common/useMenu'
import BookMetadata from './Modals/BookMetadata'
import BookSettings from './Modals/BookSettings'
import BookTeams from './Modals/BookTeams'
import BookUpload from './Modals/BookUpload'
import BookComponent from './Modals/BookComponent'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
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

const CenterSpan = styled.span`
  margin: auto;
`

const Column = styled.div`
  flex: 0 0 ${props => props.width || '100px'};
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
}
`

const ColumnTitle = styled.div`
  flex: 1 1;
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
}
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

const BookManagerPage = props => {
  const { bookId } = props.match.params

  const [rowModal, setRowModal] = useState()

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

  const { data: bookComponents } = useQuery(query.GET_BOOK_COMPONENTS, {
    variables: { bookId },
  })

  const setPageMenu = useMenu()
  const history = useHistory()
  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <BookUpload book={data.getBook} />,
            <BookMetadata book={data.getBook} />,
            <BookSettings book={data.getBook} />,
            <BookTeams book={data.getBook} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }
  }, [data])

  const test = chunk(bookComponents && bookComponents.getBookComponents, 3)

  const [front, setFront] = useState(test[0])
  const [body, setBody] = useState(test[1])

  useEffect(() => {
    setFront(test[0])
    setBody(test[1])
  }, [bookComponents])

  return (
    <Root>
      <Title>{data && data.getBook && data.getBook.title}</Title>
      <Accordion label="Front" startExpanded>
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
        {(front || []).map((item, index) => (
          <Card
            createPlaceholder={(index, item) => {
              if (front.every(fr => !fr.dirty)) {
                const cloned = Object.assign({}, item.row, {
                  dirty: true,
                  title: '',
                  updated: '',
                })

                const newArray = [...front]
                if (item.group !== 'front') {
                  newArray.splice(index, 0, cloned)
                } else {
                  newArray[item.index] = cloned
                  arrayMove(newArray, item.index, index)
                }
                setFront([...newArray])
              } else {
                const newArray = [...front]
                arrayMove(newArray, item.index, index)
                setFront(newArray)
              }
            }}
            group="front"
            id={item.id}
            index={index}
            key={`front-${item.id}`}
            moveItem={(index, item) => {
              const newArray = [...front]
              newArray[index] = item.row
              setFront(newArray)
              if (item.group !== 'front') {
                const bodyArray = [...body]
                const indexElem = bodyArray.findIndex(
                  itm => itm.id === item.row.id,
                )
                bodyArray.splice(indexElem, 1)
                setBody(bodyArray)
              }
            }}
            row={item}
          />
        ))}
      </Accordion>
      <Line />
      <Accordion label="Body" startExpanded>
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
        {(body || []).map((item, index) => (
          <Card
            onRowClick={({ rowData, index, data }) => {
            const bookComponentUrl = `/bookmanager/${bookId}/${rowData.id}`

            console.log(rowData, 'clicked')
            window.location.replace(bookComponentUrl)
            setRowModal(
              Object.assign(
                {
                  data,
                  index,
                },
                rowData,
              ),
            )
            }}
            createPlaceholder={(index, item) => {
              if (body.every(fr => !fr.dirty)) {
                const cloned = Object.assign({}, item.row, {
                  dirty: true,
                  title: '',
                  updated: '',
                })

                const newArray = [...body]
                // console.log(item, 'body')
                if (item.group !== 'body') {
                  newArray.splice(index, 0, cloned)
                } else {
                  newArray[item.index] = cloned
                  arrayMove(newArray, item.index, index)
                }
                setBody([...newArray])
              } else {
                const newBody = [...body]
                // debugger
                arrayMove(newBody, item.index, index)
                setBody(newBody)
              }
            }}
            group="body"
            id={item.id}
            index={index}
            key={`body-${item.id}`}
            moveItem={(index, item) => {
              const newArray = [...body]
              newArray[index] = item.row
              setBody(newArray)
              if (item.group !== 'body') {
                const frontArray = [...front]
                const indexElem = frontArray.findIndex(
                  itm => itm.id === item.row.id,
                )
                frontArray.splice(indexElem, 1)
                setFront(frontArray)
              }
            }}
            row={item}
          >
            <ColumnTitle>{item.title}</ColumnTitle>
            <Column>
              {' '}
              <CenterSpan>1</CenterSpan>
            </Column>
            <Column width="150px">
              <CenterSpan>-</CenterSpan>
            </Column>
            <Column>
              <CenterSpan>Previewing</CenterSpan>
            </Column>
            <Column width="200px">{item.updated}</Column>
          </Card>
        ))}
      </Accordion>
      <Line />
      <Accordion label="Back">to do</Accordion>
      {/* {rowModal ? (
        <BookComponent editMode rowData={rowModal} setRowData={setRowModal} />
      ) : null} */}
    </Root>
  )
}

export default props => (
  <DndProvider backend={HTML5Backend}>
    <BookManagerPage {...props} />
  </DndProvider>
)
