/* eslint-disable no-nested-ternary */
/* eslint-disable react/destructuring-assignment */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable react/jsx-no-useless-fragment */

import React, { useEffect } from 'react'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/client'
import { v4 as uuid } from 'uuid'
import { useHistory, useParams } from 'react-router-dom'

import { Icon, Link } from '@pubsweet/ui'
import { th, grid } from '@pubsweet/ui-toolkit'

import {
  BackLink,
  DragAndDrop,
  Pagination,
  Button,
  NavBar,
  DocumentIcon,
  SvgIcon,
  FixedLoader,
  Notification,
} from '../../components'
import query from './graphql'
import useMenu from '../../common/useMenu'
import { BookMetadata, BookSettings, BookTeams } from './Book/Modals'
import { BookComponentTabs } from './BookComponent'
import BookComponentPart from './BookComponent/BookPartComponent'
import {
  LastPublishedDate,
  StatusView,
  getNavigationCompoennts,
} from './bookManagerFunctions'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const Root = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
`

const PageMenu = styled.div`
  align-items: center;
  background: #eeeeee;
  display: flex;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  height: 50px;
  justify-content: space-between;
  max-width: 100%;
  padding: 2px 8px;
`

const Part = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: ${props => (props.grow ? 1 : 0)};
  justify-content: ${props => (props.grow ? 'center' : '')};
  margin-left: ${props =>
    props.margin ? `${props.margin}px` : th('gridUnit')};
  margin-right: ${props =>
    props.margin ? `${props.margin}px` : th('gridUnit')};
  overflow: ${props => (props.grow ? 'hidden' : 'visible')};
  text-align: ${props => props.align};
  text-overflow: ellipsis;
  white-space: ${props => (props.grow ? 'nowrap' : '')};
`

const Center = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  height: 100%;
`

const LinkNav = styled(Link)`
  align-items: center;
  color: ${th('colorText')};
  cursor: pointer;
  display: flex;
  text-decoration: none;
`

const Right = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  height: 100%;
  justify-content: flex-end;
`

const IconWraper = styled.div`
  margin-left: 8px;
  margin-right: 8px;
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

const BookComponentPage = props => {
  const { bookId, bookComponentId, organizationId } = useParams()

  const history = useHistory()
  const setPageMenu = useMenu()

  /* GRAPHQL */
  const { data: organizationData, loading: loadingOrg } = useQuery(
    query.GET_ORGANIZATION,
    {
      variables: { id: organizationId },
    },
  )

  const {
    data: bookComponentData,
    // error,
    loading: loadingBookComponent,
  } = useQuery(query.GET_BOOK_COMPONENT, {
    variables: { id: bookComponentId },
  })

  // console.log('data', bookComponentData)
  // console.log('loading', loadingBookComponent)

  // if (error) {
  //   console.error(error)
  // }

  const { loading: loadingBook, data: bookData, subscribeToMore } = useQuery(
    query.GET_BOOK_USERS,
    {
      variables: {
        id: bookId,
        input: {
          skip: 0,
          sort: { direction: 'asc', field: ['username'] },
          take: 10,
        },
      },
    },
  )

  const [newBookCompVersion, { loading: loadingNewVersion }] = useMutation(
    query.NEW_BOOK_COMPONENT_VERSION,
  )

  useEffect(() => {
    subscribeToMore({
      document: query.CONVERT_SUBSCRIPTION,
      updateQuery: (prev, { subscriptionData }) => {
        if (!subscriptionData.data) return prev
        return null
      },
      variables: { bookId },
    })
  })

  /* DATA WRANGLING */
  const organization = organizationData?.getOrganisation
  const book = bookData?.getBook

  const bookComponent = bookComponentData?.getBookComponent

  const organizationName = organization?.name

  const isMultiChapterBook = book?.settings.chapterIndependently
  const workflow = book?.workflow
  const isWord = workflow === 'word'

  const filename = bookComponent?.metadata?.filename
  const isPart = bookComponent?.componentType === 'part'

  let iconName = 'book'

  if (isWord || isMultiChapterBook) {
    iconName = 'bookWithChapters'
  }

  const organizationUrl = `/organizations/${organizationId}`
  const bookUrl = `/organizations/${organizationId}/bookmanager/${bookId}`
  const backUrl = isMultiChapterBook ? bookUrl : organizationUrl

  useEffect(() => {
    if (book) {
      setPageMenu({
        payload: {
          page: [
            <BackLink key={uuid()} to={backUrl}>
              Back to {isMultiChapterBook ? book.title : organizationName}
            </BackLink>,
            <BookMetadata book={book} key={uuid()} />,
            <BookSettings book={book} key={uuid()} />,
            <BookTeams book={book} key={uuid()} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }
  }, [bookData])

  const backPressed = () => {
    history.push(bookUrl)
  }

  const createNewBookcomponentVersion = async () => {
    const {
      data: { createNewPublishedVersion },
    } = await newBookCompVersion({
      variables: {
        id: bookComponent?.id,
      },
    }).catch(res => {
      console.error(res)

      Notification({
        message: 'Could not create new version',
        type: 'danger',
        title: 'Error',
      })
    })

    window.location.assign(
      `/organizations/${organizationId}/bookmanager/${bookId}/${createNewPublishedVersion?.bookComponentVersionId}`,
    )
  }

  const onPageClick = page => {
    const { bookId, bookComponentVersionId } = bookComponent?.publishedVersions[
      page.currentPage - 1
    ]

    history.push(
      `/organizations/${organizationId}/bookmanager/${bookId}/${bookComponentVersionId}`,
    )
  }

  const [bookComponentVersionsCount, activeBookComponentVersion] = [
    bookComponent?.publishedVersions.length || 1,
    bookComponent?.publishedVersions.findIndex(
      x => x.bookComponentVersionId === bookComponentId,
    ) + 1,
  ]

  const { prevComp, nextComp } = getNavigationCompoennts(book, bookComponentId)
  if (loadingBook || loadingBookComponent || loadingOrg)
    return <FixedLoader title="Loading data..." />
  return (
    <Wrapper>
      {!book?.settings.chapterIndependently && (
        <NavBar pushRightAfter={1} rightComponent={[]}>
          <DocumentIcon format={workflow} />

          <IconWraper>
            <SvgIcon name={iconName} />
          </IconWraper>

          <div> {book.title}</div>
        </NavBar>
      )}

      {isMultiChapterBook && (
        <PageMenu>
          <Part align="left">
            {prevComp ? (
              <Center>
                <LinkNav
                  data-test-id="previous-book-component"
                  to={`/organizations/${organizationId}/bookmanager/${bookId}/${prevComp}`}
                >
                  <Icon>chevron-left</Icon>

                  <span>Previous</span>
                </LinkNav>
              </Center>
            ) : (
              ''
            )}
          </Part>

          <Part
            align="center"
            grow={1}
            margin={20}
            title={
              bookComponent &&
              (bookComponent.title || '').replace(/<[^>]+>/g, '')
            }
          >
            <div>
              {bookComponent &&
                (bookComponent.title || '').replace(/<[^>]+>/g, '')}
            </div>

            <div>{filename && `File name: ${filename}`}</div>
          </Part>

          <Part align="right">
            {nextComp ? (
              <Right>
                <LinkNav
                  data-test-id="next-book-component"
                  to={`/organizations/${organizationId}/bookmanager/${bookId}/${nextComp}`}
                >
                  <span>Next </span>

                  <Icon>chevron-right</Icon>
                </LinkNav>
              </Right>
            ) : (
              ''
            )}
          </Part>
        </PageMenu>
      )}
      <Root>
        {loadingNewVersion && <FixedLoader title="Creating new version..." />}
        {bookComponent && book ? (
          <>
            {!loadingBook ? (
              isPart && isWord ? (
                <BookComponentPart
                  addBodyToParts={book.settings.toc.add_body_to_parts}
                  backPressed={backPressed}
                  bookComponent={bookComponent}
                />
              ) : (
                <BookComponentTabs
                  book={book}
                  bookComponent={bookComponent}
                  organizationId={organizationId}
                  tabsRightComponent={
                    <RightComponent>
                      <LastPublishedDate bookComponent={bookComponent} />
                      <StatusView book={book} bookComponent={bookComponent} />

                      {book?.settings?.multiplePublishedVersions && (
                        <>
                          <Separator />

                          <Button
                            disabled={
                              loadingNewVersion ||
                              activeBookComponentVersion !==
                                bookComponentVersionsCount ||
                              (bookComponent &&
                                bookComponent.status !== 'published')
                            }
                            onClick={createNewBookcomponentVersion}
                            outlined
                            status="primary"
                          >
                            New Published Version
                          </Button>

                          <Pagination
                            currentPage={activeBookComponentVersion}
                            navigationIcons
                            onPageChanged={onPageClick}
                            pageLimit={1}
                            renderPage={page => `V${page}`}
                            showFirstPage
                            totalRecords={bookComponentVersionsCount}
                            versionStyle
                          />
                        </>
                      )}
                    </RightComponent>
                  }
                />
              )
            ) : (
              <FixedLoader title="Loading book..." />
            )}
          </>
        ) : null}
      </Root>
    </Wrapper>
  )
}

export default props => (
  <DragAndDrop>
    <BookComponentPage {...props} />
  </DragAndDrop>
)
