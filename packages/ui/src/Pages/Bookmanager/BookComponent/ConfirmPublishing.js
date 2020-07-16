/* eslint-disable no-empty */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-danger */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import React, { useState, useContext, useEffect } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import cloneDeep from 'lodash/cloneDeep'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../components'
import query from '../graphql'
import ConstantsContext from '../../../../../client/app/constantsContext'
import { TableLocalData } from './../../../components/Datatable'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

const OutlinedButton = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};

  background: transparent;
  margin: 0 10px;

  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`
const Part = styled.span`
  font-family: ${th('fontInterface')};
  margin-right: 20px;
  margin-left: 20px;
`
const Body = styled.div`
  font-family: ${th('fontInterface')};
  margin: 20px;
`
const StyledModal = styled(Modal)`
  > div {
    width: 100%;
  }

  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
  width: 90%;
`
const Status = styled.div`
  text-transform: capitalize;
`

export default ({ book, bookComponents, setBookComponentStatus, ...props }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const [selectedRows, setSelectedRows] = useState([
    ...bookComponents.map(item => item.id),
  ])

  useEffect(() => {
    setSelectedRows(bookComponents.map(item => item.id))
  }, [bookComponents])

  const [publishBookComponent] = useMutation(query.BOOK_COMPONENT_PUBLISH)
  const { s } = useContext(ConstantsContext)

  const rowsSelection = item => {
    if (item === true) {
      setSelectedRows(['all'])
      return
    } else if (item === false) {
      setSelectedRows([])
      return
    }

    if (Array.isArray(item)) {
      const itemIds = item.map(tm => tm.id)
      if (item[0].checked) {
        const addSelectedRow = selectedRows.concat(itemIds)
        setSelectedRows([...new Set(addSelectedRow)])
      } else {
        setSelectedRows([...selectedRows.filter(id => !itemIds.includes(id))])
      }
      return
    }

    if (item.checked) {
      selectedRows.push(item.id)
      setSelectedRows([...selectedRows])
    } else {
      const index = selectedRows.indexOf(item.id)
      if (index > -1) {
        selectedRows.splice(index, 1)
      }
      setSelectedRows([...selectedRows])
    }
  }

  const columns = [
    {
      cellRenderer: 'checkbox',
      checkBoxFn: item => {
        rowsSelection(item)
      },
      dataKey: 'id',
      disableSort: true,
      headerRenderer: 'checkbox',
      headerRowRenderer: 'checkbox',
      width: '50',
    },
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <span
          dangerouslySetInnerHTML={{
            __html: cellData,
          }}
        />
      ),
      dataKey: 'title',
      disableSort: true,
      label: 'Title ',
    },

    {
      cellRenderer: () => ({ cellData }) => <>V{cellData}</>,
      dataKey: 'versionName',
      disableSort: true,
      label: 'Version',
      width: 350,
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <Status>{s(`bookComponent.status.${cellData}`)}</Status>
      ),
      dataKey: 'status',
      disableSort: true,
      label: 'Status',
      width: 450,
    },
  ]

  return (
    <Root>
      <Button
        dataTestId="book-comp-publish"
        onClick={e => {
          setIsOpen(true)
        }}
        primary
        size="small"
        {...props}
      >
        Publish
      </Button>
      <StyledModal isOpen={modalIsOpen}>
        <CreateModal width="90%">
          <ModalHeader hideModal={() => setIsOpen(false)}>
            {bookComponents.length === 1 ? (
              <>
                <Part>
                  <strong> {s('pages.publish')}</strong>
                </Part>
                <Part> {s('pages.version')} 1 </Part>
                <Part> {s('pages.status')}: Ready to publish </Part>
              </>
            ) : (
              <>{s('pages.publish')}</>
            )}
          </ModalHeader>
          <ModalBody>
            <Body>
              {bookComponents.length === 1 ? (
                <>
                  {s('confirm.publishBook')}{' '}
                  {bookComponents[0].title.replace(/<[^>]+>/g, '')}?
                </>
              ) : (
                <>
                  <TableLocalData
                    columns={columns}
                    dataTable={bookComponents || []}
                    headerHeight="40"
                    key="book-component-for-publish"
                    noDataMessage="No book components  available"
                    rowHeight="40"
                    selectedRows={selectedRows}
                    setSelectedRows={setSelectedRows}
                  />
                </>
              )}
            </Body>
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-comp-publish"
              onClick={async () => {
                publishBookComponent({
                  update: (store, { data: { publishBookComponents } }) => {
                    // const dataUpdate = store.readQuery({
                    //   query: query.GET_BOOK_USERS,
                    //   variables: {
                    //     id: publishBookComponents[0].current.bookId,
                    //     input: {
                    //       skip: 0,
                    //       sort: { direction: 'asc', field: ['username'] },
                    //       take: 10,
                    //     },
                    //   },
                    // })

                    publishBookComponents.forEach(updateBookComponent => {
                      const { current } = updateBookComponent
                      // debugger
                      try {
                        const data = cloneDeep(
                          store.readQuery({
                            query: query.GET_BOOK_COMPONENT,
                            variables: {
                              id: current.id,
                            },
                          }),
                        )
                        data.getBookComponent.fileVersions = data.getBookComponent.fileVersions.map(
                          (file, index) => {
                            if (index === 0) {
                              file.publishedDate = new Date().toISOString()
                              file.status = 'published'
                            }
                            return file
                          },
                        )
                        // Write our data back to the cache.
                        store.writeQuery({
                          data,
                          query: query.GET_BOOK_COMPONENT,
                          variables: {
                            id: current.id,
                          },
                        })
                      } catch (e) {}

                      // dataUpdate.getBook.divisions = dataUpdate.getBook.divisions.map(
                      //   div => {
                      //     div.bookComponents = div.bookComponents.map(bc => {
                      //       if (bc.id === previous.id) {
                      //         bc = current
                      //       }
                      //       return bc
                      //     })
                      //     return div
                      //   },
                      // )

                      // const updatedBook = Object.assign({}, dataUpdate.getBook)
                      // store.writeQuery({
                      //   data: {
                      //     getBook: updatedBook,
                      //   },
                      //   query: query.GET_BOOK_USERS,
                      //   variables: {
                      //     id: updateBookComponent.bookId,
                      //     input: {
                      //       skip: 0,
                      //       sort: { direction: 'asc', field: ['username'] },
                      //       take: 10,
                      //     },
                      //   },
                      // })
                    })
                  },
                  variables: {
                    bookComponent: selectedRows.map(item => ({
                      id: item,
                      type: 'newPublishedVersion',
                    })),
                  },
                })
                setIsOpen(false)
              }}
              primary
              size="small"
            >
              {s('pages.publish')}
            </Button>

            <OutlinedButton
              data-test-id="cancel-book-comp-publish"
              onClick={() => setIsOpen(false)}
              primary
            >
              {s('form.cancel')}
            </OutlinedButton>
          </ModalFooter>
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
