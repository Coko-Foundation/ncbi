/* eslint-disable no-unused-vars */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-key */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useApolloClient } from '@apollo/client'
import { th } from '@pubsweet/ui-toolkit'
import { cloneDeep } from 'lodash'
import query from './graphql'
import {
  ActionBar,
  DragAndDrop,
  NavBar,
  Document,
  IconButton,
  Line,
  Notification,
  Checkbox,
  SvgIcon,
} from '../../components'

import { FilterButton } from '../Filters'
import useMenu from '../../common/useMenu'
import {
  BookRow,
  CollectionGroupRow,
  MoveBookToGroup,
  AddGroup,
  CollectionTeam,
  CollectionSettings,
} from './index'

const Root = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: 20px;
  margin-right: 20px;
`

const SelectAll = styled.div`
  margin-left: 32px;
  padding: 8px;
`

const IconWraper = styled.div`
  margin-left: 8px;
  margin-right: 8px;
`

const SecondNavBar = styled.div`
  display: flex;
  margin-bottom: ${th('gridUnit')};
  margin-left: calc(${th('gridUnit')}*2);
  margin-top: ${th('gridUnit')};
`

const PART = 'part'

const BookManagerPage = ({
  history,
  match: {
    params: { collectionId },
  },
}) => {
  const client = useApolloClient()
  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setcollapseAll] = useState(false)
  const [selectAll, setSelectAll] = useState(false)
  const [collapsed, setCollapsed] = useState([])
  const [modalIsOpen, setIsOpen] = useState(false)

  // #region  Tree and hande data change

  const { data } = useQuery(query.GET_COLLECTION, {
    fetchPolicy: 'no-cache',
    variables: {
      id: collectionId,
    },
  })

  const setPageMenu = useMenu()

  // useEffect(() => {
  //   if (data) {
  //     setPageMenu({
  //       payload: {
  //         page: [
  //           <CollectionSettings key="book_upload" book={data} values={data} />,
  //           <CollectionTeam key="book_meta" book={data} values={data} />,
  //         ],
  //         pushRightAfter: 1,
  //       },
  //       type: 'update',
  //     })
  //   }
  // }, [])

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
      <NavBar navComponents={[<FilterButton key="nav_2" />]} pushRightAfter={1}>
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
      {/* <SecondNavBar>
        {<AddGroup book={data?.getCollection} />}
        <Button
          color={th('colorPrimaryDarker')}
          onClick={() => setcollapseAll(!collapseAll)}
          outline
          size="small"
        >
          {collapseAll ? 'Expand all' : 'Collapse all'}
        </Button>
        <Button color={th('colorPrimaryDarker')} outline size="small">
          Hide Archived
        </Button>
      </SecondNavBar> */}
      <Root>
        <br />
        {data?.getCollection?.books.length === 0 ? (
          <center>No books added in this collection yet</center>
        ) : null}
        {(data?.getCollection?.groups || []).length ? (
          <>
            {(data?.getCollection?.groups || []).map(group => (
              <CollectionGroupRow
                row={group}
                selectedRows={selectedRows}
                book={group}
                canDrag
                collapsed={
                  collapsed && collapsed.findIndex(x => x === group.id) > -1
                }
                // disableCheck={disableCheck(row)}
                index={group.id}
                key={`l0${group.id}`}
                // listId={this.props.listId}
                setCollapsed={() => setCollapsedGroup(group.id)}
                check={check}
                unCheck={unCheck}
              >
                {data?.getCollection?.books.map(book =>
                  group.books.findIndex(i => i === book.id) > -1 ? (
                    <BookRow
                      check={check}
                      unCheck={unCheck}
                      book={book}
                      inGroup
                      selectedRows={selectedRows}
                      history={history}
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
                selectedRows={selectedRows}
                history={history}
                check={check}
                unCheck={unCheck}
              />
            ))}
          </>
        )}
      </Root>
      <ActionBar
        items={[
          <MoveBookToGroup
            key="3-update-book-component-status"
            books={selectedRows}
            disabled={selectedRows.length}
            setSelectedRows={setSelectedRows}
            setSelectAll={setSelectAll}
            groups={data?.getCollection?.groups}
          />,
          <IconButton
            outlined
            color={th('colorPrimary')}
            icon="download"
            size="small"
            // onClick={() => setIsOpen(false)}
          >
            Download
          </IconButton>,
          <IconButton
            outlined
            color={th('colorPrimary')}
            icon="archive"
            size="small"
            // onClick={() => setIsOpen(false)}
          >
            Archive
          </IconButton>,
          <IconButton
            color={th('colorErrorLight')}
            danger
            data-test-id="cancel-book-metadata"
            icon="x"
            iconPosition="end"
            // onClick={() => setIsOpen(false)}
            outlined
            size="small"
          >
            Remove from collection
          </IconButton>,
        ]}
        position="fixed"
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
