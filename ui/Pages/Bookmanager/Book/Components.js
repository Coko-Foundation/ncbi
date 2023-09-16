/* eslint-disable react/prop-types */

import React from 'react'
// import PropTypes from 'prop-types'
import styled from 'styled-components'

// import { grid, th } from '@pubsweet/ui-toolkit'

import { Tabs as UITabs } from '../../../components'

import DivisionWrapper from './DivisionWrapper'
import SearchResultList from '../Search/SearchResultList'

// #region styled
const Tabs = styled(UITabs)`
  overflow-y: auto;
`

const TabHeaderLabel = styled.span`
  text-transform: capitalize;
`
// #endregion styled

const Components = props => {
  const {
    isSearchOn,
    collapsed,
    book,
    searchResults,
    loadingSearchResults,
    organizationId,
    allowedStatusesToMove,
    showHeaderRightComponent,
    selectAll,
    onReorder,
    handleTabChange,
    appliedSearchQueryParams,
    setSelectedRows,
    activeTab,
    selectedRows,
    setSelectAll,
    canDragAndDrop,
    addPartFn,
  } = props

  if (isSearchOn)
    return (
      <SearchResultList
        book={book}
        endIndex={
          searchResults?.metadata.take === '-1'
            ? searchResults?.metadata.total
            : parseInt(searchResults?.metadata.skip, 10) +
              parseInt(searchResults?.results.length, 10)
        }
        loading={loadingSearchResults}
        organizationId={organizationId}
        queryParams={appliedSearchQueryParams}
        searchResults={searchResults?.results}
        selectedRows={selectedRows}
        setSelectedRows={setSelectedRows}
        startIndex={
          searchResults?.metadata.total === '0'
            ? 0
            : parseInt(searchResults?.metadata.skip, 10) + 1
        }
        totalResults={searchResults?.metadata.total}
      />
    )

  return (
    <Tabs
      activeKey={activeTab}
      onChangeTab={handleTabChange}
      outlined
      tabItems={book.divisions.map((section, sectionIndex) => {
        const { label } = section
        return {
          key: label,
          label: (
            <TabHeaderLabel>
              {label.replace(/([a-z0-9])([A-Z])/g, '$1 $2')}
            </TabHeaderLabel>
          ),
          content: (
            <DivisionWrapper
              addPartFn={addPartFn}
              allowedStatusesToMove={allowedStatusesToMove}
              book={book}
              canDragAndDrop={canDragAndDrop}
              collapsed={collapsed}
              onReorder={onReorder}
              organizationId={organizationId}
              section={section}
              selectAll={selectAll}
              selectedRows={selectedRows}
              setSelectAll={setSelectAll}
              setSelectedRows={setSelectedRows}
              showHeaderRightComponent={showHeaderRightComponent}
            />
          ),
        }
      })}
    />
  )
}

Components.propTypes = {}

Components.defaultProps = {}

export default Components
