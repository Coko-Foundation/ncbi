/* eslint-disable no-restricted-globals */
/* eslint-disable no-shadow */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import moment from 'moment'
import { useQuery, useMutation } from '@apollo/react-hooks'
import { Icon, Link, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { DragAndDrop, Pagination } from '../../components'

import query from './graphql'
import useMenu from '../../common/useMenu'

import { BookMetadata, BookSettings, BookTeams } from './Book/Modals'

import { BookComponentTabs } from './BookComponent'

const Root = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
`

const PageMenu = styled.a`
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  height: 25px;
  background: #eeeeee;
  max-width: 100%;
  display: flex;
  padding: 2px 8px;
  align-items: center;
  margin-top: -5px;
`
const Part = styled.div`
  width: 33%;
  text-align: ${props => props.align};
  align-items: center;
`
const Center = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  cursor: pointer;
`

const Right = styled.div`
  display: flex;
  align-items: center;
  height: 100%;
  justify-content: flex-end;
  cursor: pointer;
`
const RightComponent = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  position: absolute;
  right: 50px;
  top: 95px;
`

const OutlinedButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: white;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  height: 35px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

const Status = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  border: 1px solid ${props => props.color};
  color: ${props => props.color};
  padding: 4px 8px 4px 8px;
  margin-left: 10px;
`
const Separator = styled.div`
  border-right: 2px solid #eee;
  height: 35px;
  margin: 8px;
`

const StatusView = ({ bookComponent, book }) => {
  let color = 'black'
  let statusName = ''
  switch (bookComponent.status) {
    case 'preview': {
      color = 'black'
      statusName = 'Previewing'
      break
    }
    case 'pre-published': {
      color = 'orange'
      statusName = 'Ready to publish'
      break
    }
    case 'published': {
      color = 'green'
      statusName = 'Published'
      break
    }
    case 'requestChanges': {
      color = 'orange'
      statusName = 'Request Changes'
      break
    }
    case 'requestReview': {
      color = 'blue'
      statusName = 'Request Review'
      break
    }
    case 'approve': {
      color = 'green'
      statusName = 'Approve'
      break
    }
    default: {
      color = 'black'
      statusName = ''
    }
  }

  const multiplePublishedVersions =
    book?.settings?.multiplePublishedVersions || false

  const nextVersion = bookComponent.publishedVersions.find(
    bc =>
      parseInt(bookComponent.versionName, 10) + 1 ===
      parseInt(bc.versionName, 10),
  )

  if (
    nextVersion &&
    multiplePublishedVersions &&
    nextVersion.isReplacement &&
    nextVersion.status === 'published'
  ) {
    return null
  }

  if (
    !multiplePublishedVersions &&
    nextVersion &&
    nextVersion.status === 'published'
  ) {
    return null
  }

  return <Status color={color}>{statusName}</Status>
}

const LastPublishedDate = ({ bookComponent }) => {
  if (!bookComponent.publishedDate) return null
  return (
    <span>
      Last Published:{' '}
      {moment
        .utc(bookComponent.publishedDate)
        .utcOffset(moment().utcOffset())
        .format('L LT')}
    </span>
  )
}

const BookComponentPage = props => {
  const { bookId, bookComponentId } = props.match.params
  const { prev, next } = props

  const { data } = useQuery(query.GET_BOOK_USERS, {
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })
  const [newBookCompVersion] = useMutation(query.NEW_BOOK_COMPONENT_VERSION)

  let bookObject = (data && data.getBook) || {}

  const { data: bookComponent } = useQuery(query.GET_BOOK_COMPONENT, {
    variables: { id: bookComponentId },
  })
  const bookCompId = bookComponent && bookComponent.getBookComponent.id
  const setPageMenu = useMenu()
  const bookurl = `/bookmanager/${bookId}`

  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <Link to={bookurl}>
              {data && data.getBook && data.getBook.title}
            </Link>,
            <BookMetadata book={data.getBook} />,
            <BookSettings book={data.getBook} />,
            <BookTeams book={data.getBook} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }
    bookObject = (data && data.getBook) || {}
  }, [data])

  const createNewBookcomponentVersion = async () => {
    const { data } = await newBookCompVersion({
      variables: {
        id: bookCompId,
      },
    })
    const createNewPublishedVersion = data && data.createNewPublishedVersion

    window.location.assign(
      `/bookmanager/${bookId}/${createNewPublishedVersion.bookComponentVersionId}/${location.hash}`,
    )
  }

  const bookComponentVersions =
    bookComponent?.getBookComponent.publishedVersions.length || 1

  const activeBookComponentVersion =
    bookComponent?.getBookComponent.publishedVersions.findIndex(
      x => x.bookComponentVersionId === bookComponentId,
    ) + 1

  const onPageClick = page => {
    const {
      bookId,
      bookComponentVersionId,
    } = bookComponent?.getBookComponent.publishedVersions[page.currentPage - 1]

    window.location.assign(
      `/bookmanager/${bookId}/${bookComponentVersionId}/${location.hash}`,
    )
  }

  return (
    <>
      {/* todo: will refactor this when we make it with next and previus book component */}
      <PageMenu>
        <Part align="left">
          {prev ? (
            <Center onClick={prev}>
              <Icon>chevron-left</Icon>
              <span>Previous</span>
            </Center>
          ) : (
            ''
          )}
        </Part>
        <Part align="center">
          <strong>
            {bookComponent &&
              (bookComponent.getBookComponent.title || '').replace(
                /<[^>]+>/g,
                '',
              )}
          </strong>
        </Part>
        <Part align="right">
          {next ? (
            <Right onClick={next}>
              <span>Next: </span>
              <Icon>chevron-right</Icon>
            </Right>
          ) : (
            ''
          )}
        </Part>
      </PageMenu>
      <Root>
        {bookComponent && bookObject ? (
          <>
            <RightComponent>
              <LastPublishedDate
                bookComponent={bookComponent && bookComponent.getBookComponent}
              />
              <StatusView
                book={bookObject}
                bookComponent={bookComponent && bookComponent.getBookComponent}
              />
              <Separator />
              <OutlinedButton
                disabled={
                  activeBookComponentVersion !== bookComponentVersions ||
                  (bookComponent &&
                    bookComponent.getBookComponent.status !== 'published')
                }
                onClick={createNewBookcomponentVersion}
                primary
              >
                New Version
              </OutlinedButton>
              <Pagination
                currentPage={activeBookComponentVersion}
                onPageChanged={onPageClick}
                pageLimit={1}
                renderPage={page => `V${page}`}
                showFirstPage
                totalRecords={bookComponentVersions}
              />
            </RightComponent>
            <BookComponentTabs
              book={bookObject}
              bookComponent={bookComponent?.getBookComponent}
              values={bookComponent?.getBookComponent}
            />
          </>
        ) : null}
      </Root>
    </>
  )
}

export default props => (
  <DragAndDrop>
    <BookComponentPage {...props} />
  </DragAndDrop>
)
