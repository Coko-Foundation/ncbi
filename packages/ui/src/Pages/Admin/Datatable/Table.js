/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/label-has-for */
import React, { useEffect, useState } from 'react'
import { useLazyQuery } from '@apollo/react-hooks'
import { Column, InfiniteLoader, SortDirection } from 'react-virtualized'
import {
  Checkbox as UICheckbox,
  Icon as UIIcon,
  IconButton,
} from '@pubsweet/ui'
import _ from 'lodash'
import PropTypes, { object } from 'prop-types'

import { useModal } from '@pubsweet/ui/src/molecules/modal'
import styled from 'styled-components'
import VirtualizedTable from './VirtualizedTable'
import Paginator from './Paginator'
import { getRows, calculateColumnProps } from './utils'
import { ActionBar, Confirm, Information } from '../../../components'

const Root = styled.div`
  display: flex;
  flex-direction: column;
`

const Checkbox = styled(UICheckbox)`
  padding-left: 1px;
`
const CheckboxHead = styled.div`
  padding-bottom: 7px;
`

// eslint-disable-next-line react/prop-types
const DeleteInformation = ({ hideModal }) => (
  <Information
    hideModal={hideModal}
    title="Select at least one record to delete "
    type="warning"
  />
)

// eslint-disable-next-line react/prop-types
const DeleteConfirmation = ({ hideModal }) => {
  const customLogic = () => {
    hideModal()
  }
  return (
    <Confirm
      confirmAction={customLogic}
      description="This action can't be reversed"
      hideModal={hideModal}
      title="Are you sure you want to delete these organizations? "
    />
  )
}

const DeleteIcon = ({ data }) => {
  const ctx = useModal({ component: DeleteConfirmation })
  const ctxInfo = useModal({ component: DeleteInformation })

  return (
    <IconButton
      color="#fff"
      icon="trash"
      onClick={e => {
        data.filter(x => x.checked).length
          ? ctx.showModal(e)
          : ctxInfo.showModal(e)
      }}
      primary
    />
  )
}

DeleteIcon.propTypes = {
  data: PropTypes.arrayOf(object),
}

DeleteIcon.defaultProps = {
  data: [],
}

const sortList = ({ loadedData, sortBy, sortDirection }) => {
  const newList = _.sortBy(loadedData, [sortBy])
  if (sortDirection === SortDirection.DESC) {
    return newList.reverse()
  }
  return newList
}

const handlePageChange = async page => {
  const res = await getRows(
    page,
    this.state.filterGenderValue,
    this.state.filterStatusValue,
  )

  const data = res.data.data.characters.results.map(obj => {
    obj.checked = this.state.checkAll
    return obj
  })

  this.setState(() => ({
    count: res.data.data.characters.info.count,
    loadedData: data,
    page,
    pages: res.data.data.characters.info.pages,
  }))
}

const itemsList = data => [<DeleteIcon data={data} />]

const OrganizationTable = ({ query, columns }) => {
  const [state, setState] = useState({
    checkAll: false,
    count: 0,
    filterGenderValue: '',
    filterStatusValue: '',
    loadedData: [],
    page: 1,
    pages: 0,
    perPage: 20,
    sortBy: 'name',
    sortDirection: SortDirection.ASC,
  })

  const [getData, { called, loading, data }] = useLazyQuery(
    query.GET_ORGANISATIONS,
    {
      onCompleted: res => {
        setState({
          ...state,
          count: res.getOrganisations.metadata.total,
          loadedData: state.loadedData.concat(res.getOrganisations.results),
        })
      },
      variables: {
        input: { skip: 0, take: 20 },
      },
    },
  )

  useEffect(() => {
    getData()
  }, [])

  const handleRowsScroll = ({ stopIndex }) => {
    const page = Math.ceil(stopIndex / state.perPage)
    setState({
      ...state,
      page,
    })
  }

  const headerHeight = 40
  const rowHeight = 40
  const height = rowHeight * state.perPage + headerHeight - 5 * rowHeight

  if (state.loadedData.length === 0 || loading) return null

  return (
    <Root>
      <InfiniteLoader
        isRowLoaded={({ index }) => !!state.loadedData[index]}
        loadMoreRows={({ startIndex, stopIndex }) => {
          debugger
          // loadMoreRows({ startIndex, stopIndex })
        }}
        rowCount={state.count}
        threshold={4}
      >
        {({ onRowsRendered, registerChild }) => (
          <VirtualizedTable
            headerHeight={headerHeight}
            height={height}
            onRowsRendered={props => {
              handleRowsScroll(props)
              onRowsRendered(props)
            }}
            registerChild={registerChild}
            rowCount={state.loadedData.length}
            rowGetter={({ index }) => state.loadedData[index]}
            rowHeight={rowHeight}
            rows={state.loadedData}
            scrollToAlignment="start"
            // eslint-disable-next-line no-shadow
            sort={({ sortBy, sortDirection }) => {
              // todo : here we should make the call with request parameters for sorting
              const sortedRows = sortList({
                loadedData: state.loadedData,
                sortBy,
                sortDirection,
              })
              setState({
                ...state,
                loadedData: sortedRows,
                sortBy,
                sortDirection,
              })
            }}
            sortBy={state.sortBy}
            sortDirection={state.sortDirection}
          >
            {columns.map(column => (
              <Column {...calculateColumnProps(state, setState, column)} />
            ))}
          </VirtualizedTable>
        )}
      </InfiniteLoader>
      <Paginator
        currentPage={state.page}
        onPageChange={handlePageChange}
        pageCount={state.pages}
        showStart
      />
      <ActionBar rightListItems={itemsList()} />
    </Root>
  )
}

export default OrganizationTable
