/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import styled from 'styled-components'
import { useParams } from 'react-router-dom'
import { grid } from '@pubsweet/ui-toolkit'
import CurrentUserContext from '../../../app/userContext'

import {
  BookHeader,
  Button,
  ButtonGroup,
  DragAndDrop,
  FixedLoader,
  Pagination,
} from '../../components'
import {
  BookMetadata,
  BookSettings,
  BookTeams,
  NewBookVersion,
} from './Book/Modals'
import BookComponentTabs from './BookComponent/asWholeBook/BookComponentTabs'
import {
  LastPublishedDate,
  StatusView,
  LastUpdatedDate,
} from './bookManagerFunctions'
import { canModifyBook } from '../../common/userRights'
import PermissionsGate from '../../common/PermissionsGate'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const Root = styled.div`
  display: flex;
  flex-grow: 1;
  height: calc(100% - 54px);
`

const RightComponent = styled.div`
  align-items: center;
  display: flex;
`

const Separator = styled.div`
  border-right: 2px solid #eee;
  height: 35px;
  margin: 0 ${grid(1)};
`

const BookComponentAsWholeBookPage = props => {
  const {
    book,
    createNewBookcomponentVersion,
    handleSaveMetadata,
    iconName,
    isSaving,
    loadingBook,
    loadingNewVersion,
    searchGranthub,
    workflow,
  } = props

  const { organizationId } = useParams()

  if (loadingBook) return <FixedLoader title="Loading data..." />
  const { currentUser } = useContext(CurrentUserContext)

  const hasOneModifierRoles = canModifyBook({
    currentUser,
    organizationId,
    bookId: book.id,
  })

  const hasEditRight = hasOneModifierRoles || currentUser?.auth.isPDF2XMLVendor

  return (
    <Wrapper>
      {!book?.settings.chapterIndependently && (
        <BookHeader
          childrenRight={
            hasEditRight && (
              <ButtonGroup>
                <NewBookVersion book={book} />
                <PermissionsGate scopes={['view-book-metadata']}>
                  <BookMetadata book={book} />
                </PermissionsGate>
                <PermissionsGate scopes={['view-book-settings']}>
                  <BookSettings book={book} />
                </PermissionsGate>
                <PermissionsGate scopes={['view-book-team']}>
                  <BookTeams book={book} />
                </PermissionsGate>
              </ButtonGroup>
            )
          }
          title={book.title}
          type={iconName}
          workflow={workflow}
        />
      )}

      <Root>
        {loadingNewVersion && <FixedLoader title="Creating new version..." />}
        <PermissionsGate
          scopes={[
            book.settings.chapterIndependently
              ? 'view-book-component'
              : 'view-book',
          ]}
        >
          <BookComponentTabs
            book={book}
            bookComponentMetadata={book.metadata}
            handleSaveMetadata={handleSaveMetadata}
            isSaving={isSaving}
            organizationId={organizationId}
            searchGranthub={searchGranthub}
            tabsRightComponent={
              <RightComponent>
                <LastUpdatedDate bookComponent={book} />
                <LastPublishedDate bookComponent={book} />
                <StatusView book={book} />
                {book?.settings?.multiplePublishedVersions && (
                  <>
                    <Separator />

                    <Button
                      disabled={
                        loadingNewVersion ||
                        (book && book.status !== 'published')
                      }
                      onClick={createNewBookcomponentVersion}
                      outlined
                      status="primary"
                    >
                      New Published Version
                    </Button>

                    <Pagination
                      currentPage={0}
                      navigationIcons
                      onPageChanged={{}}
                      pageLimit={1}
                      renderPage={page => `V${page}`}
                      showFirstPage
                      totalRecords={0}
                      versionStyle
                    />
                  </>
                )}
              </RightComponent>
            }
          />
        </PermissionsGate>
      </Root>
    </Wrapper>
  )
}

export default props => (
  <DragAndDrop>
    <BookComponentAsWholeBookPage {...props} />
  </DragAndDrop>
)
