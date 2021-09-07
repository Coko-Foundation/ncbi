/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-no-useless-fragment */

import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/client'
import { cloneDeep } from 'lodash'
import { v4 as uuid } from 'uuid'

import query from './graphql'
import {
  ActionBar,
  DragAndDrop,
  NavBar,
  Button,
  SvgIcon,
} from '../../components'

import { FilterButton } from '../Filters'
import CollectionMetadata from './Modals/CollectionMetadata'
import useMenu from '../../common/useMenu'
import {
  BookRow,
  CollectionGroupRow,
  MoveBookToGroup,
  CollectionSettings,
} from './index'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`

const IconWraper = styled.div`
  margin-left: 8px;
  margin-right: 8px;
`

const BookManagerPage = ({
  history,
  match: {
    params: { collectionId },
  },
}) => {
  const [selectedRows, setSelectedRows] = useState([])
  // const [collapseAll, setcollapseAll] = useState(false)
  // eslint-disable-next-line no-unused-vars
  const [selectAll, setSelectAll] = useState(false)
  const [collapsed, setCollapsed] = useState([])
  // const [modalIsOpen, setIsOpen] = useState(false)

  // #region  Tree and hande data change

  const { data } = useQuery(query.GET_COLLECTION, {
    variables: {
      id: collectionId,
    },
  })

  const setPageMenu = useMenu()

  useEffect(() => {
    if (data) {
      setPageMenu({
        payload: {
          page: [
            <CollectionSettings
              book={data}
              key="book_upload"
              values={data?.getCollection}
            />,
            // <CollectionTeam key="collection_team" book={data} values={data} />,
            <CollectionMetadata
              collection={data?.getCollection}
              key="collection_meta"
            />,
          ],
          pushRightAfter: 1,
        },
        type: 'update',
      })
    }
  }, [JSON.stringify(data)])

  const setCollapsedGroup = partId => {
    const indx = collapsed.findIndex(x => x === partId)

    if (indx < 0) {
      const arr = cloneDeep(collapsed)
      arr.push(partId)
      setCollapsed(arr)
    } else {
      const arr = cloneDeep(collapsed)
      arr.splice(indx, 1)
      setCollapsed(arr)
    }
  }

  // useEffect(() => {
  //   if (collapseAll) {
  //     setCollapsed(
  //       cloneDeep(
  //         // eslint-disable-next-line array-callback-return
  //         data?.groups.map(itm => {
  //           return itm.id
  //         }),
  //       ),
  //     )
  //   } else {
  //     setCollapsed([])
  //   }
  // }, [collapseAll])

  // useEffect(() => {
  //   if (selectAll) {
  //     const body = data.getCollection.divisions.find(
  //       div => div.label === 'body',
  //     )

  //     setSelectedRows(
  //       cloneDeep(
  //         data?.getCollection?.books.filter(
  //           itm =>
  //             itm.componentType !== PART &&
  //             itm.status !== 'converting' &&
  //             itm.divisionId === body.id,
  //         ),
  //       ),
  //     )
  //   } else {
  //     setSelectedRows([])
  //   }
  // }, [selectAll])

  const check = selectedItem => {
    setSelectedRows([...selectedRows, selectedItem])
  }

  const unCheck = selectedItem => {
    const selectedCloned = cloneDeep(selectedRows)

    selectedCloned.splice(
      selectedRows.findIndex(x => x.id === selectedItem.id),
      1,
    )

    setSelectedRows(selectedCloned)
  }

  return (
    <>
      <NavBar rightComponent={<FilterButton key="nav_2" />}>
        <IconWraper>
          <SvgIcon name="collection" />
        </IconWraper>
        <div
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: data?.getCollection?.title,
          }}
        />
      </NavBar>
      <Root>
        <br />
        {data?.getCollection?.books.length === 0 ? (
          <center>No books added in this collection yet</center>
        ) : null}
        {(data?.getCollection?.groups || []).length ? (
          <>
            {(data?.getCollection?.groups || []).map(group => (
              <CollectionGroupRow
                book={group}
                canDrag
                check={check}
                collapsed={
                  collapsed && collapsed.findIndex(x => x === group.id) > -1
                }
                index={group.id}
                // disableCheck={disableCheck(row)}
                key={`l0${group.id}`}
                row={group}
                // listId={this.props.listId}
                selectedRows={selectedRows}
                setCollapsed={() => setCollapsedGroup(group.id)}
                unCheck={unCheck}
              >
                {data?.getCollection?.books.map(book =>
                  group.books.findIndex(i => i === book.id) > -1 ? (
                    <BookRow
                      book={book}
                      check={check}
                      history={history}
                      inGroup
                      selectedRows={selectedRows}
                      unCheck={unCheck}
                    />
                  ) : null,
                )}
              </CollectionGroupRow>
            ))}
          </>
        ) : (
          <>
            {data?.getCollection?.books.map(book => (
              <BookRow
                book={book}
                check={check}
                history={history}
                key={uuid()}
                selectedRows={selectedRows}
                unCheck={unCheck}
              />
            ))}
          </>
        )}
      </Root>
      <ActionBar
        items={[
          <MoveBookToGroup
            books={selectedRows}
            disabled={selectedRows.length}
            groups={data?.getCollection?.groups}
            key="3-update-book-component-status"
            setSelectAll={setSelectAll}
            setSelectedRows={setSelectedRows}
          />,
          <Button
            icon="download"
            key={uuid()}
            outlined
            status="primary"
            // onClick={() => setIsOpen(false)}
          >
            Download
          </Button>,
          <Button
            icon="archive"
            key={uuid()}
            outlined
            status="primary"
            // onClick={() => setIsOpen(false)}
          >
            Archive
          </Button>,
          <Button
            data-test-id="cancel-book-metadata"
            icon="x"
            iconPosition="end"
            key={uuid()}
            outlined
            // onClick={() => setIsOpen(false)}
            status="danger"
          >
            Remove from collection
          </Button>,
        ]}
        pushRightAfter={1}
      />
    </>
  )
}

export default props => (
  <DragAndDrop>
    <BookManagerPage {...props} />
  </DragAndDrop>
)
