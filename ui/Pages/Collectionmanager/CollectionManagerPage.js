/* eslint-disable no-unused-vars */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-no-useless-fragment */

import React, { useEffect, useState } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/client'
import { getOperationName } from '@apollo/client/utilities'
import _, { cloneDeep } from 'lodash'
import { th } from '@pubsweet/ui-toolkit'
import DivisionContainer from '../Bookmanager/Book/DivisionContainer'
import query from './graphql'
import {
  ActionBar,
  DragAndDrop,
  NavBar,
  SvgIcon,
  Checkbox,
  Button,
  ButtonGroup,
  BackLink,
} from '../../components'

import { FilterButton } from '../Filters'
import CollectionMetadata from './Modals/CollectionMetadata'
import useMenu from '../../common/useMenu'
import {
  CollectionRow,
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

  const [modalPartIsOpen, setPartIsOpen] = useState(false)
  const [modalValues, setModalValues] = useState({})

  // #region  Tree and hande data change

  const { data, refetch } = useQuery(query.GET_COLLECTION, {
    variables: {
      id: collectionId,
    },
  })

  useEffect(() => {
    refetch()
  }, [])

  const [updateCollectionOrder] = useMutation(query.UPDATE_CUSTOM_GROUP_ORDER)

  const collectionData = data?.getCollection || {
    books: [],
    settings: {},
    customGroups: [],
    components: [],
  }

  const hasGroups = collectionData.settings.group_books

  const hascustomgroups =
    collectionData.settings.group_books &&
    collectionData.settings.group_books_by === 'customGroupTitles'

  const setPageMenu = useMenu()

  useEffect(() => {
    if (data) {
      setPageMenu({
        payload: {
          page: [
            <BackLink
              key="back"
              to={`/organizations/${collectionData.organisation.id}`}
            >
              Back to {collectionData.organisation?.name}
            </BackLink>,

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
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }
  }, [JSON.stringify(data)])

  const setCollapsedGroup = customcollectionId => {
    const indx = collapsed.findIndex(x => x === customcollectionId)

    if (indx < 0) {
      const arr = cloneDeep(collapsed)
      arr.push(customcollectionId)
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
          (collectionData.customGroups || []).map(itm => {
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

  const sortComponents = (itemsArray = [], sortingArr = []) => {
    itemsArray.sort((a, b) => {
      return sortingArr.indexOf(a.id) - sortingArr.indexOf(b.id)
    })

    return itemsArray
  }

  const getTreeList = (list = [], components = []) => {
    const listItems = sortComponents(list, components)
    return listItems.map(x => {
      const thisBooks = cloneDeep(x.books)
      const thisComponents = cloneDeep(x.components)

      if (x.collectionType === 'customGroup') {
        return {
          ...x,
          children: sortComponents(thisBooks, thisComponents),
        }
      }

      return x
    })
  }

  const merge = _.unionBy(
    collectionData.books,
    collectionData.customGroups,
    'id',
  )

  const rootComponents =
    merge && merge.filter(x => collectionData.components.includes(x.id))

  const treeList = getTreeList(rootComponents, collectionData.components)

  return (
    <RootPage>
      <AddGroup
        collection={collectionData}
        modalIsOpen={modalPartIsOpen}
        setIsOpen={setPartIsOpen}
        values={modalValues}
      />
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
          {hascustomgroups && (
            <Button
              data-test-id="addBookPart"
              icon="plus"
              onClick={e => {
                e.stopPropagation()
                setPartIsOpen(true)
                setModalValues({})
              }}
              primary
              size="small"
            >
              Add Group
            </Button>
          )}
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
        {treeList.length === 0 && <center>No books added yet</center>}
        <DivisionContainer
          allComponents={merge}
          canDrag={false}
          collapsed={collapsed}
          divisionId={collectionData.id}
          dragComponent={() => {}}
          id={collectionData.id}
          key={`division${collectionData.id}`}
          onRowClick={item => {
            const { id } = item

            if (item.collectionType === 'customGroup') {
              setPartIsOpen(true)
              setModalValues(item)
            } else {
              const bcId =
                (item.workflow === 'xml' || item.workflow === 'pdf') &&
                !item.settings.chapterIndependently
                  ? item.bookComponents[0]?.bookComponentVersionId
                  : ''

              history.push(
                `/organizations/${collectionData.organisation.id}/bookmanager/${id}/${bcId}`,
              )
            }
          }}
          rootComponents={treeList || []}
          rowComponent={CollectionRow}
          selectedRows={selectedRows}
          setCollapsedPart={setCollapsedGroup}
          setSelectedRows={setSelectedRows}
          testId={collectionData.title}
          updateOrder={item => {
            const finalPostObject = {
              collectionId: collectionData.id,
              ids: [item.row.id],
              index: item.index,
            }

            updateCollectionOrder({
              refetchQueries: [getOperationName(query.GET_COLLECTION)],
              variables: finalPostObject,
            }).catch(res => {
              console.error(res)

              Notification({
                message: 'Could not update',
                type: 'danger',
                title: 'Error',
              })
            })
          }}
        />
      </Root>

      <ActionBar
        leftComponent={
          <ButtonGroup>
            <MoveBookToGroup
              books={selectedRows}
              disabled={!hascustomgroups || selectedRows.length === 0}
              groups={sortComponents(
                cloneDeep(collectionData.customGroups),
                collectionData.components,
              )}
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
