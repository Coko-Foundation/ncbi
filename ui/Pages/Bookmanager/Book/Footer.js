/* eslint-disable react/prop-types */

import React from 'react'
// import PropTypes from 'prop-types'
// import styled from 'styled-components'

// import { grid, th } from '@pubsweet/ui-toolkit'

import {
  ActionBar,
  Button,
  ButtonGroup,
  Pagination,
  FixedLoader,
} from '../../../components'
import MoveComponents from '../../../components/MoveComponents'
import Information from '../../../components/Information'
import PermissionsGate from '../../../common/PermissionsGate'

const Footer = props => {
  const {
    activeTab,
    bodyDivisionId,
    bookSourceTypeModal,
    canPublishBc,
    currentPages,
    disablePublishBtn,
    disableReloadPreviewBtn,
    divisionsMap,
    groupChaptersInParts,
    handlePageChange,
    handlePublish,
    handleReloadPreview,
    handleSubmit,
    isAllowedToMoveChapters,
    isAllowedToRepeatChapters,
    isDisabledSubmit,
    isMoved,
    isOrderedManually,
    isSelectedRowInDivisionTopLevel,
    isSubmitting,
    loadingRepeat,
    moveLoading,
    onMoveSearch,
    onReorder,
    pageSize,
    partsList,
    publishing,
    reconvertingBc,
    repeatChapters,
    searchMoveComponentsData,
    searchMoveComponentsLoading,
    searchOrFilterActive,
    selectedRows,
    setBookSourceTypeModalIsOpen,
    setIsMoved,
    setSelectedRows,
    totalRecords,
    updatePlacement,
    updatingOrder,
  } = props

  const handleReorder = (
    componentIds,
    targetId,
    action,
    partId,
    parentIdsToRefresh,
  ) => {
    setIsMoved(isMoved + 1)
    setSelectedRows([])
    return onReorder(componentIds, targetId, action, partId, parentIdsToRefresh)
  }

  return (
    <>
      {publishing && <FixedLoader title="Publishing in progress..." />}
      {isSubmitting && <FixedLoader title="Submitting Files..." />}
      {updatingOrder && <FixedLoader title="Updating order" />}
      {reconvertingBc && <FixedLoader title="Reloading preview..." />}

      <ActionBar
        leftComponent={
          <ButtonGroup>
            {canPublishBc && (
              <PermissionsGate scopes={['publish-book-component']}>
                <Button
                  data-test-id="book-comp-publish"
                  disabled={
                    selectedRows.length === 0 || publishing || disablePublishBtn
                  }
                  loading={publishing}
                  onClick={handlePublish}
                  status="primary"
                >
                  {publishing ? 'Publishing...' : 'Publish'}
                </Button>
              </PermissionsGate>
            )}

            <Information
              hideModal={() => setBookSourceTypeModalIsOpen(false)}
              isOpen={bookSourceTypeModal}
              title="Complete the required 'Book Source type' field in the Book Metadata, and then come back to this action."
              type="warning"
            />

            <PermissionsGate scopes={['book-reload-preview']}>
              <Button
                data-test-id="reload-preview-book-components"
                disabled={disableReloadPreviewBtn || publishing}
                key="reload-preview-book-components"
                loading={reconvertingBc}
                onClick={handleReloadPreview}
                primary
              >
                Reload preview
              </Button>
            </PermissionsGate>

            <PermissionsGate scopes={['view-book-component-submit']}>
              <Button
                data-test-id="submit-book-component"
                disabled={isDisabledSubmit}
                key="submit-book-component"
                loading={isSubmitting}
                onClick={() => handleSubmit()}
                primary
              >
                Submit
              </Button>
            </PermissionsGate>

            {(isOrderedManually || groupChaptersInParts) && (
              <PermissionsGate scopes={['move-book-to']}>
                <MoveComponents
                  autoSorted={!isOrderedManually}
                  bodyId={bodyDivisionId}
                  divisionId={divisionsMap[activeTab].id}
                  groupInParts={groupChaptersInParts}
                  isDisabled={!isAllowedToMoveChapters}
                  isLoading={updatingOrder || moveLoading}
                  key="move-book-component"
                  listOfParts={searchMoveComponentsData}
                  loadingParts={searchMoveComponentsLoading}
                  onReorder={handleReorder}
                  onSearch={onMoveSearch}
                  selectedBookComponents={selectedRows}
                  updatePlacement={params => {
                    updatePlacement(params)
                    setIsMoved(isMoved + 1)
                  }}
                />
              </PermissionsGate>
            )}

            {groupChaptersInParts && activeTab === 'body' && (
              <PermissionsGate scopes={['repeat-book-to']}>
                <MoveComponents
                  bodyId={bodyDivisionId}
                  isDisabled={!isAllowedToRepeatChapters}
                  isLoading={loadingRepeat}
                  isSelectedRowInDivisionTopLevel={
                    isSelectedRowInDivisionTopLevel
                  }
                  key="repeat-book-component"
                  listOfParts={partsList}
                  loadingParts={searchMoveComponentsLoading}
                  onSearch={onMoveSearch}
                  repeatChapters
                  selectedBookComponents={selectedRows}
                  updatePlacement={params => {
                    repeatChapters(params)
                    setIsMoved(isMoved + 1)
                  }}
                />
              </PermissionsGate>
            )}
          </ButtonGroup>
        }
        middleComponent={
          <Pagination
            currentPage={
              currentPages[searchOrFilterActive ? 'search' : activeTab]
            }
            key="pagination"
            onPageChanged={handlePageChange}
            pageLimit={pageSize}
            pageNeighbours={1}
            showFirstPage
            totalRecords={totalRecords}
          />
        }
      />
    </>
  )
}

Footer.propTypes = {}

Footer.defaultProps = {}

export default Footer
