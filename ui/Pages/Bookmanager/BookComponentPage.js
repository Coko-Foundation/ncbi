/* eslint-disable no-nested-ternary */
/* eslint-disable react/jsx-key */
/* eslint-disable react/destructuring-assignment */
/* eslint-disable no-restricted-globals */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'

import { useQuery, useMutation } from '@apollo/client'
import { Icon, Link } from '@pubsweet/ui'
import { th, grid } from '@pubsweet/ui-toolkit'
import {
  DragAndDrop,
  Pagination,
  Button,
  Status,
  NavBar,
  DocumentIcon,
  SvgIcon,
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
  getComponentFileName,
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

const MenuLink = styled(Link)`
  color: white;
  text-decoration: none;
`

const BookComponentPage = props => {
  const { bookId, bookComponentId, organizationid } = props.match.params
  const { history } = props

  const [newBookCompVersion] = useMutation(query.NEW_BOOK_COMPONENT_VERSION)

  const { loading: loadingBook, data } = useQuery(query.GET_BOOK_USERS, {
    notifyOnNetworkStatusChange: true,
    variables: {
      id: bookId,
      input: {
        skip: 0,
        sort: { direction: 'asc', field: ['username'] },
        take: 10,
      },
    },
  })

  let bookObject = (data && data.getBook) || {}

  const { data: bookComponent } = useQuery(query.GET_BOOK_COMPONENT, {
    variables: { id: bookComponentId },
  })

  const bookCompId = bookComponent?.getBookComponent?.id
  const setPageMenu = useMenu()

  const bcId =
    (data?.getBook.workflow === 'xml' || data?.getBook.workflow === 'pdf') &&
    !data?.getBook.settings.chapterIndependently
      ? bookComponentId
      : ''

  const bookurl = `/organizations/${organizationid}/bookmanager/${bookId}/${bcId}`

  const backPressed = () => {
    history.push(bookurl)
  }

  useEffect(() => {
    if (data && data.getBook) {
      setPageMenu({
        payload: {
          page: [
            <MenuLink to={bookurl}>
              {data && data.getBook && data.getBook.title}
            </MenuLink>,
            <BookMetadata book={data.getBook} />,
            <BookSettings book={data.getBook} />,
            <BookTeams book={data.getBook} organizationid={organizationid} />,
          ],
          pushRightAfter: 2,
        },
        type: 'update',
      })
    }

    bookObject = (data && data.getBook) || {}
  }, [data])

  const createNewBookcomponentVersion = async () => {
    const {
      data: { createNewPublishedVersion },
    } = await newBookCompVersion({
      variables: {
        id: bookCompId,
      },
    })

    window.location.assign(
      `/organizations/${organizationid}/bookmanager/${bookId}/${createNewPublishedVersion?.bookComponentVersionId}/${location.hash}`,
    )
  }

  const onPageClick = page => {
    const {
      bookId,
      bookComponentVersionId,
    } = bookComponent?.getBookComponent.publishedVersions[page.currentPage - 1]

    history.push(
      `/organizations/${organizationid}/bookmanager/${bookId}/${bookComponentVersionId}/${location.hash}`,
    )
  }

  const [bookComponentVersionsCount, activeBookComponentVersion] = [
    bookComponent?.getBookComponent.publishedVersions.length || 1,
    bookComponent?.getBookComponent.publishedVersions.findIndex(
      x => x.bookComponentVersionId === bookComponentId,
    ) + 1,
  ]

  const { prevComp, nextComp } = getNavigationCompoennts(
    bookObject,
    bookComponentId,
  )

  const filename = getComponentFileName(bookComponent)
  const isWord = bookObject.workflow === 'word'
  let iconName = 'book'

  if (
    data?.getBook?.workflow === 'word' ||
    data?.getBook?.settings.chapterIndependently
  ) {
    iconName = 'bookWithChapters'
  }

  return (
    <Wrapper>
      {!data?.getBook?.settings.chapterIndependently && (
        <NavBar
          pushRightAfter={1}
          rightComponent={[
            <Status status={`${bookObject.workflow} Conversion`} />,
          ]}
        >
          <DocumentIcon format={bookObject.workflow} />

          <IconWraper>
            <SvgIcon name={iconName} />
          </IconWraper>

          <div> {data?.getBook.title}</div>
        </NavBar>
      )}

      {data?.getBook?.settings.chapterIndependently && (
        <PageMenu>
          <Part align="left">
            {prevComp ? (
              <Center>
                <LinkNav
                  data-test-id="previous-book-component"
                  to={`/organizations/${organizationid}/bookmanager/${bookId}/${prevComp}${location.hash}`}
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
              (bookComponent.getBookComponent.title || '').replace(
                /<[^>]+>/g,
                '',
              )
            }
          >
            <div>
              {bookComponent &&
                (bookComponent.getBookComponent.title || '').replace(
                  /<[^>]+>/g,
                  '',
                )}
            </div>

            <div>{filename && `File name: ${filename}`}</div>
          </Part>

          <Part align="right">
            {nextComp ? (
              <Right>
                <LinkNav
                  data-test-id="next-book-component"
                  to={`/organizations/${organizationid}/bookmanager/${bookId}/${nextComp}${location.hash}`}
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
        {bookComponent && bookObject ? (
          <>
            {!loadingBook ? (
              bookComponent?.getBookComponent.componentType === 'part' &&
              bookObject?.workflow === 'word' ? (
                <BookComponentPart
                  addBodyToParts={bookObject?.settings?.add_body_to_parts}
                  backPressed={backPressed}
                  bookComponent={bookComponent?.getBookComponent}
                />
              ) : (
                <BookComponentTabs
                  book={data?.getBook}
                  bookComponent={bookComponent?.getBookComponent}
                  organizationid={organizationid}
                  tabsRightComponent={
                    <RightComponent>
                      <LastPublishedDate
                        bookComponent={bookComponent?.getBookComponent}
                      />

                      {isWord && (
                        <StatusView
                          book={bookObject}
                          bookComponent={bookComponent?.getBookComponent}
                        />
                      )}

                      {bookObject?.settings?.multiplePublishedVersions &&
                        isWord && (
                          <>
                            <Separator />

                            <Button
                              disabled={
                                activeBookComponentVersion !==
                                  bookComponentVersionsCount ||
                                (bookComponent &&
                                  bookComponent.getBookComponent.status !==
                                    'published')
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
              'loading...'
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
