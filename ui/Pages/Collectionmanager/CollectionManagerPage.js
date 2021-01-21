/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-key */
/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
/* eslint-disable react/jsx-sort-props */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import styled from 'styled-components'
import { useQuery } from '@apollo/client'
import { th } from '@pubsweet/ui-toolkit'
import { cloneDeep } from 'lodash'
import query from './graphql'
import {
  ActionBar,
  DragAndDrop,
  NavBar,
  IconButton,
  SvgIcon,
} from '../../components'

import { FilterButton } from '../Filters'
import {
  BookRow,
  // CollectionTeam,
  // CollectionSettings,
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

  // #region  Tree and hande data change

  const { data } = useQuery(query.GET_COLLECTION, {
    fetchPolicy: 'no-cache',
    variables: {
      id: collectionId,
    },
  })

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
        <Button color={th('colorPrimaryDarker')} outline size="small">
          Hide Archived
        </Button>
      </SecondNavBar> */}
      <Root>
        <br />
        {data?.getCollection?.books.length === 0 ? (
          <center>No books added in this collection yet</center>
        ) : null}

        {data?.getCollection?.books.map(book => (
          <BookRow
            book={book}
            selectedRows={selectedRows}
            history={history}
            check={check}
            unCheck={unCheck}
            key={`book${book.id}`}
          />
        ))}
      </Root>
      <ActionBar
        items={[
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
