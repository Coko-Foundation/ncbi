/* eslint-disable no-nested-ternary */
/* eslint-disable react/jsx-key */
/* eslint-disable react/destructuring-assignment */
/* eslint-disable no-restricted-globals */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
import React, { useEffect } from 'react'
import styled from 'styled-components'
import moment from 'moment'
import { useQuery, useMutation } from '@apollo/client'
import { Icon, Link } from '@pubsweet/ui'
import { th, grid } from '@pubsweet/ui-toolkit'
import { DragAndDrop, Pagination, Status, Button } from '../../components'
import query from './graphql'
import useMenu from '../../common/useMenu'
import { BookMetadata, BookSettings, BookTeams } from './Book/Modals'
import { BookComponentTabs } from './BookComponent'
import BookComponentPart from './BookComponent/BookPartComponent'
import { getTreeList } from './bookManagerFunctions'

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

const StatusView = ({ bookComponent, book }) => {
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

  const revise = bookComponent.reviewsResponse.filter(
    item => item.decision === 'requestChanges',
  ).length

  const approved = bookComponent.reviewsResponse.filter(
    item => item.decision === 'approve',
  ).length

  let bcStatus = bookComponent.status
  if (bookComponent.status === 'error') bcStatus = 'errors'
  return (
    <Status
      approved={approved}
      hasBackground
      revise={revise}
      status={bcStatus}
    />
  )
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
  const { bookId, bookComponentId, organizationid } = props.match.params
  const { history } = props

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

  const [newBookCompVersion] = useMutation(query.NEW_BOOK_COMPONENT_VERSION)

  let bookObject = (data && data.getBook) || {}

  const { data: bookComponent } = useQuery(query.GET_BOOK_COMPONENT, {
    variables: { id: bookComponentId },
  })

  const bookCompId = bookComponent?.getBookComponent.id
  const setPageMenu = useMenu()
  const bookurl = `/organizations/${organizationid}/bookmanager/${bookId}`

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
    const { data } = await newBookCompVersion({
      variables: {
        id: bookCompId,
      },
    })

    const createNewPublishedVersion = data && data.createNewPublishedVersion

    window.location.assign(
      `/organizations/${organizationid}/bookmanager/${bookId}/${createNewPublishedVersion.bookComponentVersionId}/${location.hash}`,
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

    history.push(
      `/organizations/${organizationid}/bookmanager/${bookId}/${bookComponentVersionId}/${location.hash}`,
    )
  }

  let [prevComp, nextComp] = [null, null]

  if (bookObject.bookComponents) {
    const divisionId = bookObject?.bookComponents?.find(
      x =>
        x.bookComponentVersionId === bookComponentId ||
        x.publishedVersions.findIndex(
          i => i.bookComponentVersionId === bookComponentId,
        ) > -1,
    )?.divisionId

    const divisionBookComponents =
      bookObject.divisions.find(x => x.id === divisionId)?.bookComponents || []

    const bookComponentsTree = getTreeList(
      divisionBookComponents,
      bookObject.bookComponents,
    )

    const orderedIds = []

    bookComponentsTree.forEach(itm => {
      orderedIds.push(itm.id)

      if (itm.children.length > 0) {
        itm.children.forEach(child1 => {
          orderedIds.push(child1.id)

          child1.bookComponents.length > 0 &&
            orderedIds.push(...child1.bookComponents)
        })
      }
    })

    const curBvId = bookObject.bookComponents.find(
      x =>
        x.bookComponentVersionId === bookComponentId ||
        x.publishedVersions.findIndex(
          i => i.bookComponentVersionId === bookComponentId,
        ) > -1,
    )?.id

    const currentIndex = orderedIds?.findIndex(x => x === curBvId)

    const previousIndex = currentIndex - 1
    const nextIndex = currentIndex + 1

    if (previousIndex >= 0) {
      const previousId = orderedIds[previousIndex]

      const component = bookObject.bookComponents.find(x => x.id === previousId)

      if (component) {
        prevComp = component.bookComponentVersionId
      }
    }

    if (nextIndex < orderedIds.length) {
      const nextId = orderedIds[nextIndex]
      const component = bookObject.bookComponents.find(x => x.id === nextId)

      if (component) {
        nextComp = component.bookComponentVersionId
      }
    }
  }

  let filename = ''

  if (bookComponent?.getBookComponent.fileVersions?.length > 0) {
    filename = bookComponent?.getBookComponent?.fileVersions[0].sourceFile?.name
  } else if (bookComponent?.getBookComponent.publishedVersions.length > 0) {
    filename =
      bookComponent?.getBookComponent?.publishedVersions[0].metadata?.filename
  }

  return (
    <Wrapper>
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
            (bookComponent.getBookComponent.title || '').replace(/<[^>]+>/g, '')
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
                        bookComponent={
                          bookComponent && bookComponent.getBookComponent
                        }
                      />
                      <StatusView
                        book={bookObject}
                        bookComponent={
                          bookComponent && bookComponent.getBookComponent
                        }
                      />
                      {bookObject?.settings?.multiplePublishedVersions && (
                        <>
                          <Separator />
                          <Button
                            disabled={
                              activeBookComponentVersion !==
                                bookComponentVersions ||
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
                            totalRecords={bookComponentVersions}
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
    {/* eslint-disable-next-line react/jsx-props-no-spreading */}
    <BookComponentPage {...props} />
  </DragAndDrop>
)
