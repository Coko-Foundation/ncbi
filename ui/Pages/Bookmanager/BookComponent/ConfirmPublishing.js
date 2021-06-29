/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable import/no-useless-path-segments */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-empty */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useContext, useEffect } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'
import cloneDeep from 'lodash/cloneDeep'
import { th } from '@pubsweet/ui-toolkit'
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  TableWithToolbar,
  Button,
  Notification,
} from '../../../components'
import query from '../graphql'
import ConstantsContext from '../../../../app/constantsContext'
import { TableLocalData } from './../../../components/Datatable'

const Part = styled.span`
  font-family: ${th('fontInterface')};
  margin-left: 20px;
  margin-right: 20px;
`

const Body = styled.div`
  font-family: ${th('fontInterface')};
  margin: 20px;
`

const Status = styled.div`
  text-transform: capitalize;
`

export default ({ book, bookComponents, setBookComponentStatus, ...props }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [selectedOptions, setSelectedOptions] = useState([])

  useEffect(() => {
    setSelectedOptions(
      bookComponents.map(item => ({
        ...item,
        checked: true,
        option: { label: 'New Published version', value: 'new' },
      })),
    )
  }, [bookComponents])

  const [publishBookComponent] = useMutation(query.BOOK_COMPONENT_PUBLISH)
  const { s } = useContext(ConstantsContext)

  // const options = [
  //   { label: 'New Published version', value: 'new' },
  //   { label: 'Replacement', value: 'replacement' },
  // ]

  const columns = [
    {
      cellRenderer: () => ({ cellData, rowData }) => (
        <span
          // eslint-disable-next-line react/no-danger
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
      width: 250,
    },
    {
      cellRenderer: () => ({ cellData }) => (
        <Status>{s(`bookComponent.status.${cellData}`)}</Status>
      ),
      dataKey: 'status',
      disableSort: true,
      label: 'Status',
      width: 350,
    },
  ]

  return (
    <>
      <Button
        dataTestId="book-comp-publish"
        onClick={() => {
          setIsOpen(true)
        }}
        status="primary"
        {...props}
      >
        Publish
      </Button>
      <Modal
        isOpen={modalIsOpen}
        style={{
          overlay: { zIndex: 1 },
        }}
      >
        <ModalHeader hideModal={() => setIsOpen(false)}>
          {bookComponents.length === 1 ? (
            <>
              <Part>
                <strong> {s('pages.publish')}</strong>
              </Part>
              <Part>
                {s('pages.version')} {bookComponents[0]?.versionName}{' '}
              </Part>
              <Part> {s('pages.status')}: Ready to publish </Part>
            </>
          ) : (
            <>{s('pages.publish')}</>
          )}
        </ModalHeader>
        <ModalBody
          style={{ height: bookComponents.length <= 3 ? '20vh' : '70vh' }}
        >
          <Body>
            {bookComponents.length === 1 ? (
              <>
                {s('confirm.publishBook')}{' '}
                <strong>
                  {bookComponents[0].title.replace(/<[^>]+>/g, '')}
                </strong>
              </>
            ) : (
              <div>
                <TableWithToolbar selected={selectedOptions.map(sel => sel.id)}>
                  {({ checkboxColumn, selectedRows, setSelectedRows }) => (
                    <TableLocalData
                      columns={[checkboxColumn].concat(columns)}
                      dataTable={selectedOptions}
                      headerHeight={40}
                      key="book-component-for-publish"
                      noDataMessage="No book components  available"
                      rowHeight={40}
                      selectedRows={selectedRows}
                      setSelectedRows={setSelectedRows}
                    />
                  )}
                </TableWithToolbar>
              </div>
            )}
          </Body>
        </ModalBody>
        <ModalFooter>
          <Button
            data-test-id="save-book-comp-publish"
            onClick={async () => {
              // todo: add refetch data or ddefine what to update in cashe
              publishBookComponent({
                update: (store, { data: { publishBookComponents } }) => {
                  publishBookComponents.forEach(updateBookComponent => {
                    const { current } = updateBookComponent

                    try {
                      const data = cloneDeep(
                        store.readQuery({
                          query: query.GET_BOOK_COMPONENT,
                          variables: {
                            id: current.id,
                          },
                        }),
                      )

                      // data.getBookComponent.file_Versions = data.getBookComponent.file_Versions.map(
                      //   (file, index) => {
                      //     if (index === 0) {
                      //       file.publishedDate = new Date().toISOString()
                      //       file.status = 'published'
                      //     }

                      //     return file
                      //   },
                      // )

                      // Write our data back to the cache.
                      store.writeQuery({
                        data,
                        query: query.GET_BOOK_COMPONENT,
                        variables: {
                          id: current.id,
                        },
                      })
                    } catch (e) {}
                  })
                },
                variables: {
                  bookComponent: selectedOptions
                    .filter(sel => sel.checked)
                    .map(item => ({
                      id: item.id,
                      type: item.option.value,
                    })),
                },
              }).catch(e => {
                Notification({
                  type: 'danger',
                  message: e.message || "Can't publish",
                  title: 'Error',
                })
              })

              setIsOpen(false)
            }}
            status="primary"
          >
            {s('pages.publish')}
          </Button>

          <Button
            data-test-id="cancel-book-comp-publish"
            onClick={() => setIsOpen(false)}
            outlined
            status="primary"
          >
            {s('form.cancel')}
          </Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
