/* eslint-disable spaced-comment */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable no-unused-expressions */
/* eslint-disable sort-keys */
/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-plusplus */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation, useApolloClient } from '@apollo/react-hooks'
import { getOperationName } from 'apollo-utilities'
import { Accordion, TextField, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import _, { cloneDeep } from 'lodash'
import DivisionContainer from './Book/DivisionContainer'
import query from './graphql'
import {
  ActionBar,
  DragAndDrop,
  NavBar,
  Document,
  IconButton,
  Line,
  BookIcon,
  Notification,
} from '../../components'
import { FilterButton } from '../Filters'
import useMenu from './../../common/useMenu'
import { ConfirmPublishing } from './BookComponent'
import {
  BookMetadata,
  BookSettings,
  BookTeams,
  BookUpload,
  BookTOC,
  BookPart,
  MoveBookComponents,
} from './Book/Modals'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`

const HeaderAccorddion = styled.div`
  position: absolute;
  display: flex;
  left: 100px;
`
// eslint-disable-next-line no-unused-vars
const arrayMove = (array, oldIndex, newIndex) => {
  const arr = cloneDeep(array)
  if (newIndex >= arr.length) {
    let k = newIndex - arr.length + 1
    while (k--) {
      arr.push(undefined)
    }
  }
  arr.splice(newIndex, 0, arr.splice(oldIndex, 1)[0])
  return arr // for testing
}

const unflatten = arr => {
  const tree = []
  const mappedArr = {}
  let arrElem
  let mappedElem

  // First map the nodes of the array to an object -> create a hash table.
  for (let i = 0, len = arr.length; i < len; i++) {
    arrElem = arr[i]
    mappedArr[arrElem.id] = arrElem
    mappedArr[arrElem.id].children = []
  }

  // eslint-disable-next-line no-restricted-syntax
  for (const id in mappedArr) {
    // eslint-disable-next-line no-prototype-builtins
    if (mappedArr.hasOwnProperty(id)) {
      mappedElem = mappedArr[id]
      // If the element is not at the root level, add it to its parent array of children.
      if (mappedElem.parentid) {
        // eslint-disable-next-line no-unused-expressions
        mappedElem?.parentid && mappedArr[mappedElem?.parentid]?.children
          ? mappedArr[mappedElem?.parentid].children.push(mappedElem)
          : null
      }
      // If the element is at the root level, add it to first level elements array.
      else {
        tree.push(mappedElem)
      }
    }
  }
  return tree
}

const sortedBookComponents = (collection, orderdIds) => {
  const sortedCollection = _.sortBy(collection, item =>
    orderdIds.indexOf(item.id),
  )
  return unflatten(sortedCollection)
}

const BookManagerPage = ({
  history,
  match: {
    params: { bookId },
  },
}) => {
  const client = useApolloClient()
  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setcollapseAll] = useState(false)
  const { data, loading } = useQuery(query.GET_BOOK_USERS, {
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
  const [readyToPublishComponents] = useMutation(
    query.BOOK_COMPONENT_READY_TO_PUBLISH,
  )
  const Publish =
    selectedRows.length > 0
      ? selectedRows.every(x => x.status === 'pre-published')
      : false

  const readyToPublish =
    selectedRows.length > 0
      ? selectedRows.every(x => x.status === 'preview')
      : false
  const [search, setSearch] = React.useState({ value: '' })

  //#region  Tree and hande data change
  const setPageMenu = useMenu()
  const [treeList, setTreeList] = useState()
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

      const updatedSelection = selectedRows.map(sel => {
        data.getBook.divisions.forEach(div => {
          div.bookComponents.forEach(bc => {
            if (sel.id === bc.id) {
              sel = bc
            }
          })
        })
        return sel
      })

      setSelectedRows([...updatedSelection])
      const bcFullList = [...data?.getBook.bookComponents]
      const bcFullList1 = [...data?.getBook.bookComponents]

      _.forEach(bcFullList, item => {
        _.forEach(bcFullList1, i => {
          if (item.id === i.id) return false
          if (
            item.id !== i.id &&
            i.bookComponents.findIndex(el => el === item.id) > -1
          ) {
            item.parentid = i.id
            return false
          }
          return true
        })
      })
      setTreeList(bcFullList)
    }
  }, [JSON.stringify(data)])
  ////#endregion

  if (loading) return null
  return (
    <>
      <NavBar
        navComponents={[
          <TextField
            name="search"
            onChange={event => setSearch({ value: event.target.value })}
            placeholder="search"
            value={search.value}
            width="50px!important"
          />,
          <BookTOC book={data.getBook} divisions={data.getBook.divisions} />,
          <FilterButton />,
        ]}
        pushRightAfter={1}
      >
        <Document format={data.getBook.workflow} />{' '}
        <BookIcon book={data.getBook} /> <div> {data.getBook.title}</div>
      </NavBar>
      <Root>
        {data.getBook.divisions.map(section => [
          <Accordion
            label={section.label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
            startExpanded
          >
            {section.label === 'body' &&
            data?.getBook?.settings.group_chapters_in_parts ? (
              <HeaderAccorddion>
                <BookPart book={data.getBook} />
                <Button
                  color={th('colorPrimaryDarker')}
                  onClick={() => setcollapseAll(!collapseAll)}
                  outline
                  size="small"
                >
                  {collapseAll ? 'Expand' : 'Collapse all'}
                </Button>
              </HeaderAccorddion>
            ) : (
              ''
            )}

            <DivisionContainer
              book={data && data.getBook}
              bookComponents={sortedBookComponents(
                treeList?.filter(item => item.divisionId === section.id),
                section.bookComponents,
              )}
              canDrag={
                data.getBook.settings?.toc?.order_chapters_by === 'manual'
              }
              key={`division${section.id}`}
              collapseAll={collapseAll}
              divisionId={section.id}
              divisionName={section.label}
              id={section.id}
              dragComponent={({
                operation,
                monitor,
                targetRow,
                updateIndex,
                dragIndex,
                moveIndex,
              }) => {
                const source = monitor.getItem()
                const sourceRow = source.row
                console.log('bm', operation, sourceRow, targetRow)
                // get old data from main query
                const dataUpdate = cloneDeep(
                  client.readQuery({
                    query: query.GET_BOOK_USERS,
                    variables: {
                      id: bookId,
                      input: {
                        skip: 0,
                        sort: { direction: 'asc', field: ['username'] },
                        take: 10,
                      },
                    },
                  }),
                )
                const divisions = cloneDeep(dataUpdate.getBook.divisions)
                const parts = cloneDeep(dataUpdate.getBook.parts)
                const sourceDivision = cloneDeep(
                  divisions.find(x => x.id === sourceRow.divisionId),
                )
                const partBc = dataUpdate.getBook.parts.find(
                  x => x.id === targetRow.parentid,
                )
                console.log(operation)
                // pushOneLevelUp
                //  changeSection
                switch (operation) {
                  case 'moveCard':
                    // if nested rows reorderPartComponent
                    if (targetRow.parentid) {
                      if (partBc) {
                        const newIndex = partBc.bookComponents.findIndex(
                          x => x === targetRow.id,
                        )
                        const oldIndex = partBc.bookComponents.findIndex(
                          x => x === sourceRow.id,
                        )
                        partBc.bookComponents = arrayMove(
                          partBc.bookComponents,
                          oldIndex,
                          newIndex,
                        )

                        dataUpdate.getBook.parts.map(i => {
                          if (i.id === partBc.id) {
                            return partBc
                          }
                          return i
                        })
                      }
                    }
                    // move book component insede  division (first level)
                    dataUpdate.getBook.divisions = divisions.map(div => {
                      if (div.id === targetRow.divisionId) {
                        const dIndex = div.bookComponents.findIndex(
                          x => x === sourceRow.id,
                        )
                        const mIndex = div.bookComponents.findIndex(
                          x => x === targetRow.id,
                        )
                        const updatedBC = arrayMove(
                          div.bookComponents,
                          dIndex,
                          mIndex,
                        )
                        div.bookComponents = cloneDeep(updatedBC)
                        return div
                      }
                      return div
                    })
                    break
                  case 'setCardChild':
                    // 1.set book component id in target part
                    dataUpdate.getBook.parts = cloneDeep(
                      parts.map(p => {
                        const bc = cloneDeep(p.bookComponents)

                        if (p.id === targetRow.id) {
                          const index = bc.findIndex(x => x === sourceRow.id)
                          if (index === -1) {
                            bc.push(sourceRow.id)
                            p.bookComponents = bc
                          }
                        } else {
                          const index = bc.findIndex(x => x === sourceRow.id)
                          if (index > -1) {
                            bc.splice(index, 1)
                          }
                          p.bookComponents = bc
                        }
                        return p
                      }),
                    )

                    // 2. update book component part id
                    dataUpdate.getBook.bookComponents = cloneDeep(
                      dataUpdate.getBook.bookComponents.map(itm => {
                        if (itm.id === sourceRow.id) {
                          itm.parentid = targetRow.id
                        }
                        return itm
                      }),
                    )
                    break
                  default:
                    break
                }
                // const result = []
                // // sort bookComponents[] of book according  each division bookComponents[] field
                // _.forEach(dataUpdate.getBook.divisions, division => {
                //   const sorting = cloneDeep(division.bookComponents)
                //   const res = sortedBookComponents(
                //     data.getBook.bookComponents.filter(
                //       x => x.divisionId === division.id,
                //     ),
                //     sorting,
                //   )
                //   result.push(...res)
                // })

                // dataUpdate.getBook.bookComponents = result
                client.writeQuery({
                  data: dataUpdate,
                  query: query.GET_BOOK_USERS,
                  variables: {
                    id: data.getBook.id,
                    input: {
                      skip: 0,
                      sort: { direction: 'asc', field: ['username'] },
                      take: 10,
                    },
                  },
                })
                console.log(
                  'result ordered',
                  dataUpdate.getBook.bookComponents
                    .filter(x => x.componentType === 'part')
                    .map(
                      ({
                        id,
                        title,
                        children,
                        componentType,
                        parentid,
                        bookComponents,
                      }) => ({
                        id,
                        parentid,
                        children,
                        componentType,
                        title,
                        bookComponents,
                      }),
                    ),
                )
              }}
              moveCard={(dragIndex, moveIndex) => {
                // get old data from main query
                const dataUpdate = cloneDeep(
                  client.readQuery({
                    query: query.GET_BOOK_USERS,
                    variables: {
                      id: bookId,
                      input: {
                        skip: 0,
                        sort: { direction: 'asc', field: ['username'] },
                        take: 10,
                      },
                    },
                  }),
                )

                const divisions = cloneDeep(dataUpdate.getBook.divisions)

                // move book component in division
                dataUpdate.getBook.divisions = divisions.map(div => {
                  if (div.id === section.id) {
                    div.bookComponents = arrayMove(
                      div.bookComponents,
                      dragIndex,
                      moveIndex,
                    )
                  }
                  return div
                })

                const result = []
                // sort bookComponents[] of book according  each division bookComponents[] field
                _.forEach(dataUpdate.getBook.divisions, division => {
                  const sorting = cloneDeep(division.bookComponents)
                  const res = sortedBookComponents(
                    data.getBook.bookComponents.filter(
                      x => x.divisionId === division.id,
                    ),
                    sorting,
                  )
                  result.push(...res)
                })
                // console.log('result ordered', result)
                dataUpdate.getBook.bookComponents = result
                client.writeQuery({
                  data: dataUpdate,
                  query: query.GET_BOOK_USERS,
                  variables: {
                    id: data.getBook.id,
                    input: {
                      skip: 0,
                      sort: { direction: 'asc', field: ['username'] },
                      take: 10,
                    },
                  },
                })
                // eslint-disable-next-line no-console
                console.log('moved Card', dataUpdate)
              }}
              onRowClick={item => {
                const bookComponentUrl = `/bookmanager/${bookId}/${item.bookComponentVersionId}`
                history.push(bookComponentUrl)
              }}
              pushCard={(bookComponent, index, sectionId) => {
                try {
                  const dataUpdate = cloneDeep(
                    client.readQuery({
                      query: query.GET_BOOK_USERS,
                      variables: {
                        id: bookId,
                        input: {
                          skip: 0,
                          sort: { direction: 'asc', field: ['username'] },
                          take: 10,
                        },
                      },
                    }),
                  )
                  // division where book compoennt is moved to
                  const foundDivision = section
                  const foundDivisionComponents =
                    foundDivision.bookComponents || []
                  // previous devision
                  const previousDivision = data.getBook.divisions.find(
                    div => div.id === bookComponent.listId,
                  )
                  const previousDivisionComponents =
                    previousDivision?.bookComponents || []

                  const componentId = bookComponent.row.id
                  bookComponent.listId = sectionId

                  const foundIndex = previousDivision.bookComponents.findIndex(
                    b => b === componentId,
                  )

                  if (foundIndex > -1) {
                    // we are removing from one section, and puting in another one
                    previousDivisionComponents.splice(foundIndex, 1)
                    foundDivisionComponents.push(bookComponent.row.id)
                  }

                  client.writeData({
                    data: previousDivision,
                    id: `Division:${previousDivision.id}`,
                  })
                  client.writeData({
                    data: bookComponent.row,
                    id: `BookComponent:${bookComponent.row.id}`,
                  })
                  client.writeData({
                    data: foundDivision,
                    id: `Division:${sectionId}`,
                  })
                  dataUpdate.getBook.divisions = cloneDeep(
                    dataUpdate.getBook.divisions,
                  ).map(div => {
                    if (div.id === previousDivision.id) {
                      return previousDivision
                    }
                    if (div.id === sectionId) {
                      return foundDivision
                    }
                    return div
                  })

                  const bcOrdered = []
                  _.forEach(dataUpdate.getBook.divisions, item => {
                    bcOrdered.push(...item.bookComponents)
                  })
                  const result = sortedBookComponents(
                    data.getBook.bookComponents,
                    bcOrdered,
                  )

                  dataUpdate.getBook.bookComponents = _.set(result)

                  console.log('pushed Card', dataUpdate)

                  client.writeQuery({
                    data: dataUpdate,
                    query: query.GET_BOOK_USERS,
                    variables: {
                      id: data.getBook.id,
                      input: {
                        skip: 0,
                        sort: { direction: 'asc', field: ['username'] },
                        take: 10,
                      },
                    },
                  })
                } catch (e) {
                  Notification({
                    type: 'danger',
                    title: 'An error happened',
                    message: 'cant drop',
                  })
                }
              }}
              selectedRows={selectedRows}
              reorderPartComponent={(children, siblling) => {
                const dataUpdate = cloneDeep(
                  client.readQuery({
                    query: query.GET_BOOK_USERS,
                    variables: {
                      id: bookId,
                      input: {
                        skip: 0,
                        sort: { direction: 'asc', field: ['username'] },
                        take: 10,
                      },
                    },
                  }),
                )

                const partBc = dataUpdate.getBook.parts.find(
                  x => x.id === siblling.parentid,
                )
                if (partBc) {
                  const newIndex = partBc.bookComponents.findIndex(
                    x => x === siblling.id,
                  )
                  const oldIndex = partBc.bookComponents.findIndex(
                    x => x === children.row.id,
                  )
                  partBc.bookComponents = arrayMove(
                    partBc.bookComponents,
                    oldIndex,
                    newIndex,
                  )

                  dataUpdate.getBook.parts.map(i => {
                    if (i.id === partBc.id) {
                      return partBc
                    }
                    return i
                  })
                  client.writeQuery({
                    data: dataUpdate,
                    query: query.GET_BOOK_USERS,
                    variables: {
                      id: data.getBook.id,
                      input: {
                        skip: 0,
                        sort: { direction: 'asc', field: ['username'] },
                        take: 10,
                      },
                    },
                  })
                  console.log('reorder child Card', dataUpdate)
                }
              }}
              setCardChild={(children, parent) => {
                try {
                  // set id in part book compoennts
                  // update book component part id
                  const dataUpdate = cloneDeep(
                    client.readQuery({
                      query: query.GET_BOOK_USERS,
                      variables: {
                        id: bookId,
                        input: {
                          skip: 0,
                          sort: { direction: 'asc', field: ['username'] },
                          take: 10,
                        },
                      },
                    }),
                  )

                  const divisin = data.getBook.divisions.find(
                    div => div.id === children.listId,
                  )
                  const part = data.getBook.parts.find(x => x.id === parent.id)
                  // 1.
                  part.bookComponents.push(children.row.id)

                  const previousDivision = cloneDeep(divisin)
                  // 2.
                  previousDivision.bookComponents.map(itm => {
                    if (itm.id === children.row.id) {
                      itm.partId = parent.id
                      itm.parentid = parent.id
                    }
                    return itm
                  })
                  // previousDivision.bookComponents.map(itm => {
                  //   if (itm.id === parent.id) {
                  //     itm.bookComponents.push(children.row.id)
                  //   }
                  //   return itm
                  // })

                  dataUpdate.getBook.divisions = cloneDeep(
                    dataUpdate.getBook.divisions,
                  ).map(div => {
                    if (div.id === previousDivision.id) {
                      return previousDivision
                    }
                    return div
                  })

                  const bcOrdered = []
                  _.forEach(dataUpdate.getBook.divisions, item => {
                    bcOrdered.push(...item.bookComponents)
                  })
                  const result = sortedBookComponents(
                    data.getBook.bookComponents,
                    bcOrdered,
                  )
                  dataUpdate.getBook.bookComponents = _.set(result)

                  dataUpdate.getBook.parts = cloneDeep(
                    dataUpdate.getBook.parts,
                  ).map(p => {
                    if (p.id === part.id) {
                      return part
                    }
                    return p
                  })

                  // client.writeQuery({
                  //   data: dataUpdate,
                  //   query: query.GET_BOOK_USERS,
                  //   variables: {
                  //     id: data.getBook.id,
                  //     input: {
                  //       skip: 0,
                  //       sort: { direction: 'asc', field: ['username'] },
                  //       take: 10,
                  //     },
                  //   },
                  // })
                } catch (e) {
                  console.log('Error setCardChild', e)
                  Notification({
                    type: 'danger',
                    title: 'An error happened',
                    message: 'cant drop',
                  })
                }
              }}
              pushOneLevelUp={children => {
                try {
                  const dataUpdate = cloneDeep(
                    client.readQuery({
                      query: query.GET_BOOK_USERS,
                      variables: {
                        id: bookId,
                        input: {
                          skip: 0,
                          sort: { direction: 'asc', field: ['username'] },
                          take: 10,
                        },
                      },
                    }),
                  )
                  const source = children
                  // things  to be changed
                  // 1. remove item from part
                  // 2. update item parentid to part parentid
                  // 3. update book bookCompoent order
                  console.log('pushOneLevelUp', children)
                  // debugger
                  const divisin = data.getBook.divisions.find(
                    div => div.id === children.divisionId,
                  )
                  const thisDivision = cloneDeep(divisin)

                  const currPart = data.getBook.parts.find(
                    x => x.id === source.parentid,
                  )
                  // 1
                  if (!currPart) return
                  const bcPartIndex = currPart.bookComponents.findIndex(
                    x => x === source.id,
                  )
                  currPart.bookComponents.splice(bcPartIndex, 1)
                  const parentComponent = data.getBook.bookComponents.find(
                    x => x.id === source.parentid,
                  )
                  // 2
                  dataUpdate.getBook.bookComponents.map(x => {
                    if (x.id === source.id) {
                      x.parentid = parentComponent.parentid
                    }
                    return x
                  })

                  const partIndex = thisDivision.bookComponents.findIndex(
                    x => x === currPart.id,
                  )
                  const bcIndex = thisDivision.bookComponents.findIndex(
                    x => x === source.id,
                  )
                  // 3
                  thisDivision.bookComponents = arrayMove(
                    thisDivision.bookComponents,
                    bcIndex,
                    partIndex + 1,
                  )
                  const index = partIndex + 1

                  dataUpdate.getBook.divisions = cloneDeep(
                    dataUpdate.getBook.divisions,
                  ).map(div => {
                    if (div.id === thisDivision.id) {
                      return thisDivision
                    }
                    return div
                  })

                  const bcOrdered = []
                  _.forEach(dataUpdate.getBook.divisions, item => {
                    bcOrdered.push(...item.bookComponents)
                  })
                  const result = sortedBookComponents(
                    data.getBook.bookComponents,
                    bcOrdered,
                  )
                  dataUpdate.getBook.bookComponents = _.set(result)
                  const divisionId = thisDivision.id
                  const partId = currPart.id
                  const correctDivision =
                    divisionId &&
                    data.getBook.divisions.findIndex(x => x.id === divisionId) >
                      -1
                  const correctPart =
                    !partId ||
                    (partId &&
                      data.getBook.parts.findIndex(x => x.id === partId) > -1)
                  if (correctDivision && correctPart) {
                    console.log('---', currPart.parentid, {
                      bookId: data.getBook.id,
                      divisionId,
                      id: source.id,
                      index,
                      partId: currPart.parentid || null,
                    })
                    updateBookComponentOrder({
                      variables: {
                        bookId: data.getBook.id,
                        divisionId,
                        id: [source.id],
                        index,
                        partId: currPart.parentid,
                      },
                    })
                  }

                  client.writeQuery({
                    data: dataUpdate,
                    query: query.GET_BOOK_USERS,
                    variables: {
                      id: data.getBook.id,
                      input: {
                        skip: 0,
                        sort: { direction: 'asc', field: ['username'] },
                        take: 10,
                      },
                    },
                  })
                } catch (e) {
                  console.log('Error push one level up')
                  Notification({
                    type: 'danger',
                    title: 'An error happened',
                    message: 'cant drop',
                  })
                }
              }}
              setSelectedRows={setSelectedRows}
              testId={section.label}
              updateOrder={({
                listId: divisionId,
                index,
                row: { id, partId },
              }) => {
                console.log(
                  'update order in backend',
                  {
                    bookId: data.getBook.id,
                    divisionId,
                    id,
                    index,
                    partId,
                  },
                  // data.getBook.bookComponents.find(x => x.id === id),
                  // data.getBook.parts.find(x => x.id === partId),
                  // data.getBook.divisions.find(x => x.id === divisionId).label,
                )

                const correctDivision =
                  divisionId &&
                  data.getBook.divisions.findIndex(x => x.id === divisionId) >
                    -1
                const correctPart =
                  !partId ||
                  (partId &&
                    data.getBook.parts.findIndex(x => x.id === partId) > -1)
                if (correctDivision && correctPart) {
                  updateBookComponentOrder({
                    refetchQueries: [getOperationName(query.GET_BOOK_USERS)],
                    variables: {
                      bookId: data.getBook.id,
                      divisionId,
                      ids: [id],
                      index,
                      partId,
                    },
                  })
                } else {
                  !correctDivision
                    ? Notification({
                        type: 'warning',
                        message: 'Cant drop outside divisions',
                      })
                    : null
                  !correctPart
                    ? Notification({
                        type: 'warning',
                        message: 'Cant drop in a chapter',
                      })
                    : null
                }
              }}
            />
          </Accordion>,
          <Line />,
        ])}
      </Root>{' '}
      <ActionBar
        items={[
          <ConfirmPublishing
            book={data && data.getBook}
            bookComponents={selectedRows}
            data-test-id="update-book-component-status"
            disabled={!Publish}
          />,
          <IconButton
            background={th('colorPrimary')}
            data-test-id="update-book-component-status"
            disabled={!readyToPublish}
            icon="check"
            onClick={() => {
              readyToPublishComponents({
                variables: {
                  bookComponents: selectedRows.map(selected => ({
                    id: selected.id,
                    status: 'pre-published',
                  })),
                },
              })
            }}
            primary
            size="small"
          >
            Ready to publish
          </IconButton>,
          <MoveBookComponents
            book={data?.getBook}
            treeList={treeList}
            bookComponents={selectedRows}
            disabled={selectedRows.length}
            setSelectedRows={setSelectedRows}
          />,
        ]}
        position="fixed"
        pushRightAfter={3}
      />
    </>
  )
}

export default props => (
  <DragAndDrop>
    <BookManagerPage {...props} />
  </DragAndDrop>
)
