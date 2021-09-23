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
import { th } from '@pubsweet/ui-toolkit'

import query from './graphql'
import {
  ActionBar,
  DragAndDrop,
  NavBar,
  SvgIcon,
  Checkbox,
  Button,
  ButtonGroup,
} from '../../components'

import { FilterButton } from '../Filters'
import CollectionMetadata from './Modals/CollectionMetadata'
import useMenu from '../../common/useMenu'
import {
  BookRow,
  CollectionGroupRow,
  MoveBookToGroup,
  CollectionSettings,
  AddGroup,
} from './index'

const Root = styled.div`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
  padding: 0 20px;
`

const RootPage = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const CollectionBar = styled.div`
  display: flex;
  flex-direction: row;
  padding: ${th('gridUnit')};
`

const IconWraper = styled.div`
  margin-left: 8px;
  margin-right: 8px;
`

const SelectAll = styled.div`
  padding: ${th('gridUnit')};
  padding-left: calc(${th('gridUnit')}*2);
`

const CollectionManagerPage = ({
  history,
  match: {
    params: { collectionId },
  },
}) => {
  const [selectedRows, setSelectedRows] = useState([])
  const [collapseAll, setcollapseAll] = useState(false)
  const [selectAll, setSelectAll] = useState(false)
  const [collapsed, setCollapsed] = useState([])
  // const [modalIsOpen, setIsOpen] = useState(false)

  // #region  Tree and hande data change

  const { data } = useQuery(query.GET_COLLECTION, {
    variables: {
      id: collectionId,
    },
  })

  const collectionData = data?.getCollection || {
    books: [],
    settings: {},
    groups: [],
  }

  const hasGroups = collectionData.settings.group_books

  const hascustomgroups =
    collectionData.settings.group_books &&
    collectionData.settings.group_books_by === 'customGroupTitles'

  // console.log({ hascustomgroups, collectionData })
  const setPageMenu = useMenu()

  useEffect(() => {
    if (data) {
      setPageMenu({
        payload: {
          page: [
            <CollectionSettings
              book={data}
              key="book_upload"
              values={collectionData}
            />,
            // <CollectionTeam key="collection_team" book={data} values={data} />,
            <CollectionMetadata
              collection={collectionData}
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

  useEffect(() => {
    if (collapseAll) {
      setCollapsed(
        cloneDeep(
          // eslint-disable-next-line array-callback-return
          (collectionData.groups || []).map(itm => {
            return itm.id
          }),
        ),
      )
    } else {
      setCollapsed([])
    }
  }, [collapseAll])

  useEffect(() => {
    if (selectAll) {
      setSelectedRows(
        cloneDeep(
          collectionData.books.filter(itm => itm.componentType !== 'group'),
        ),
      )
    } else {
      setSelectedRows([])
    }
  }, [selectAll])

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
    <RootPage>
      <NavBar rightComponent={<FilterButton key="nav_2" />}>
        <IconWraper>
          <SvgIcon name="collection" />
        </IconWraper>
        <div
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: collectionData?.title,
          }}
        />
      </NavBar>
      <Root>
        <CollectionBar>
          <SelectAll>
            <Checkbox
              checked={selectAll}
              label="Select all"
              name="selectAll"
              onClick={() => setSelectAll(!selectAll)}
              value={selectAll}
            />
          </SelectAll>
          {hascustomgroups && <AddGroup collection={collectionData} />}
          {hasGroups && (
            <Button
              color={th('colorPrimaryDarker')}
              onClick={e => {
                e.stopPropagation()
                setcollapseAll(!collapseAll)
              }}
              outlined
              size="small"
              status="primary"
            >
              {collapseAll ? 'Expand all' : 'Collapse all'}
            </Button>
          )}
        </CollectionBar>
        {collectionData?.books.length === 0 ? (
          <center>No books added in this collection yet</center>
        ) : null}
        {(collectionData?.groups || []).length ? (
          <>
            {(collectionData?.groups || []).map(group => (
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
                {collectionData?.books.map(book =>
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
            {collectionData?.books.map(book => (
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
        leftComponent={
          <ButtonGroup>
            <MoveBookToGroup
              books={selectedRows}
              disabled={!hascustomgroups || selectedRows.length === 0}
              groups={collectionData?.groups || []}
              key="3-update-book-component-status"
              setSelectAll={setSelectAll}
              setSelectedRows={setSelectedRows}
            />
          </ButtonGroup>
        }
      />
    </RootPage>
  )
}

export default props => (
  <DragAndDrop>
    <CollectionManagerPage {...props} />
  </DragAndDrop>
)
