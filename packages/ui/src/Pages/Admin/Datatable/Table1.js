/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
/* eslint-disable jsx-a11y/label-has-for */
import React, { Component } from 'react'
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
// import Paginator from './Paginator'
import { getRows } from './utils'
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

class OrganizationTable extends Component {
  constructor(props) {
    super(props)
    const sortBy = 'name'
    const sortDirection = SortDirection.ASC

    this.state = {
      checkAll: false,
      count: 0,
      filterGenderValue: '',
      filterStatusValue: '',
      loadedData: [],
      page: 1,
      pages: 0,
      perPage: 20,
      sortBy,
      sortDirection,
    }

    this.handleChange = this.handleChange.bind(this)
    this.handleChangeStatus = this.handleChangeStatus.bind(this)
    this.handleRowsScroll = this.handleRowsScroll.bind(this)
    this.handlePageChange = this.handlePageChange.bind(this)
  }

  componentDidMount() {
    this.loadMoreRows({ startIndex: 0, stopIndex: 0 })
  }

  handleRowsScroll({ stopIndex }) {
    this.setState(prevState => {
      const page = Math.ceil(stopIndex / prevState.perPage)
      return { page }
    })
  }

  async handlePageChange(page) {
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

  handleChange(event) {
    this.setState({ filterGenderValue: event.target.value })

    getRows(0, event.target.value, this.state.filterStatusValue).then(res => {
      const data = res.data.data.characters.results.map(obj => {
        obj.checked = this.state.checkAll
        return obj
      })

      this.setState({
        count: res.data.data.characters.info.count,
        loadedData: data,
        pages: res.data.data.characters.info.pages,
      })
    })
  }

  handleChangeStatus(event) {
    this.setState({ filterStatusValue: event.target.value })

    getRows(0, this.state.filterGenderValue, event.target.value).then(res => {
      const data = res.data.data.characters.results.map(obj => {
        obj.checked = this.state.checkAll
        return obj
      })

      this.setState({
        count: res.data.data.characters.info.count,
        loadedData: data,
        pages: res.data.data.characters.info.pages,
      })
    })
  }

  sortList = ({ loadedData, sortBy, sortDirection }) => {
    const newList = _.sortBy(loadedData, [sortBy])
    if (sortDirection === SortDirection.DESC) {
      return newList.reverse()
    }
    return newList
  }

  loadMoreRows = ({ startIndex, stopIndex }) => {
    const newPage = Math.ceil(stopIndex / this.state.perPage)

    getRows(
      newPage,
      this.state.filterGenderValue,
      this.state.filterStatusValue,
    ).then(res => {
      const data = res.data.data.characters.results.map(obj => {
        obj.checked = this.state.checkAll
        return obj
      })

      this.setState(prevstate => ({
        count: res.data.data.characters.info.count,
        loadedData: this.state.loadedData.concat(data),
        page: newPage,
        pages: res.data.data.characters.info.pages,
      }))
    })
  }

  headerRendererGender = () => <input placeholder=" Search" type="text" />

  headerRendererCheck = () => (
    <CheckboxHead>
      <Checkbox
        checkAll="true"
        checked={this.state.checkAll || false}
        name="checkbox"
        onChange={event => {
          const data = this.state.loadedData.map(obj => {
            // eslint-disable-next-line no-param-reassign
            obj.checked = event.target.checked
            return obj
          })

          return this.setState({
            checkAll: event.target.checked,
            loadedData: data,
          })
        }}
      />
    </CheckboxHead>
  )

  cellRendererCheck = ({ cellData }) => {
    const index = this.state.loadedData.findIndex(item => item.id === cellData)
    return (
      <Checkbox
        checked={this.state.loadedData[index].checked || false}
        name="checkbox"
        onChange={event => {
          const prevState = this.state.loadedData
          prevState[index].checked = event.target.checked
          return this.setState({ loadedData: prevState })
        }}
        recodId={cellData}
      />
    )
  }

  render() {
    const {
      page,
      perPage,
      pages,
      sortBy,
      sortDirection,
      loadedData,
    } = this.state

    const headerHeight = 40
    const rowHeight = 40
    const height = rowHeight * perPage + headerHeight - 5 * rowHeight
    const itemsList = [<DeleteIcon data={this.state.loadedData} />]

    return (
      <Root>
        <InfiniteLoader
          isRowLoaded={({ index }) => !!this.state.loadedData[index]}
          loadMoreRows={({ startIndex, stopIndex }) => {
            this.loadMoreRows({ startIndex, stopIndex })
          }}
          rowCount={this.state.count}
          threshold={4}
        >
          {({ onRowsRendered, registerChild }) => (
            <VirtualizedTable
              headerHeight={headerHeight}
              height={height}
              onRowsRendered={props => {
                this.handleRowsScroll(props)
                onRowsRendered(props)
              }}
              registerChild={registerChild}
              rowCount={loadedData.length}
              rowGetter={({ index }) => this.state.loadedData[index]}
              rowHeight={rowHeight}
              rows={this.state.loadedData}
              scrollToAlignment="start"
              // eslint-disable-next-line no-shadow
              sort={({ sortBy, sortDirection }) => {
                // todo : here we should make the call with request parameters for sorting
                const sortedRows = this.sortList({
                  loadedData,
                  sortBy,
                  sortDirection,
                })
                this.setState({ loadedData: sortedRows, sortBy, sortDirection })
              }}
              sortBy={sortBy}
              sortDirection={sortDirection}
            >
              <Column
                cellRenderer={this.cellRendererCheck}
                dataKey="id"
                disableSort
                headerRenderer={this.headerRendererCheck}
                headerRowRenderer={this.headerRendererCheck}
                width={100}
              />

              <Column
                dataKey="id"
                disableSort
                label="Organization"
                width={300}
              />
              <Column dataKey="name" label="Email" width={250} />
              <Column
                dataKey="name"
                disableSort
                label="Org Admins"
                width={250}
              />
            </VirtualizedTable>
          )}
        </InfiniteLoader>
        <Paginator
          currentPage={page}
          onPageChange={this.handlePageChange}
          pageCount={pages}
          showStart
        />

        <ActionBar rightListItems={itemsList} />
      </Root>
    )
  }
}

export default OrganizationTable
