/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-empty */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { useState, useContext, useEffect } from 'react'
import { useMutation } from '@apollo/react-hooks'
import styled from 'styled-components'
import cloneDeep from 'lodash/cloneDeep'
import Modal from 'react-modal'
import { Button, Checkbox } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import Select from 'react-select'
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
const StyledSelect = styled(Select)`
  width: 500px;
  margin-right: 10px;
  margin-left: 10px;
  display: inline-block;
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

const Selection = styled.div`
  font-size: 11px;
  position: absolute;
  right: 20px;
  margin-top: 20px;
  z-index: 9;
  display: flex;
  flex-direction: column;
`

export default ({ book, bookComponents, setBookComponentStatus, ...props }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [applySelectionAll, setSelection] = useState(false)
  const [selectedRows, setSelectedRows] = useState([])
  const [selectedOptions, setSelectedOptions] = useState([])
  const V1 = '1'
  useEffect(() => {
    setSelectedRows(bookComponents.map(item => item.id))
    setSelectedOptions(
      bookComponents.map(item => ({
        id: item.id,
        option: { value: 'new', label: 'New Published version' },
      })),
    )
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

  const multiplePublishedVersions =
    book?.settings?.multiplePublishedVersions || false

  const options = [
    { value: 'new', label: 'New Published version' },
    { value: 'replace', label: 'Replacement' },
  ]

  const setSelectedValue = (selected, cellData) => {
    if (applySelectionAll) {
      const newSelectedOptions = selectedOptions.map(item => {
        return {
          id: item.id,
          option:
            bookComponents.find(itm => itm.id === item.id).versionName === V1
              ? options[0]
              : selected,
        }
      })
      setSelectedOptions(newSelectedOptions)
    } else {
      const opt = selectedOptions.findIndex(item => item.id === cellData + '')
      const newselectedOpt = selectedOptions
      newselectedOpt[opt].option = selected
      setSelectedOptions([...newselectedOpt])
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
      width: 50,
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
    {
      cellRenderer: () => ({ cellData, rowData }) =>
        multiplePublishedVersions ? (
          <StyledSelect
            cacheOptions
            className="basic-single"
            classNamePrefix="select"
            defaultOptions
            isDisabled={rowData.versionName === V1}
            isSearchable={false}
            menuPortalTarget={document.body}
            name="search"
            onChange={selected => setSelectedValue(selected, cellData)}
            options={[...options]}
            value={selectedOptions.find(item => item.id === cellData)?.option}
          />
        ) : null,
      dataKey: 'id',
      disableSort: true,
      label: 'Publish as',
      width: multiplePublishedVersions ? 550 : '0',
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
                <Part>
                  {s('pages.version')} {bookComponents[0]?.versionName}{' '}
                </Part>
                <Part> {s('pages.status')}: Ready to publish </Part>
              </>
            ) : (
              <>{s('pages.publish')}</>
            )}
          </ModalHeader>
          <ModalBody>
            <Body>
              <p>
                Publishing as a replacement updates your chapter on Bookshelf
                with the revisions you've made. The previous version will no
                longer be accessible on Bookshelf. <br />
                Publishing as a new published version creates a new version of
                your chapter on Bookshelf that contains your substantive
                updates. Previous versions will also be accessible on Bookshelf
                since they are part of the scientific record.
              </p>
              <hr />
              {bookComponents.length === 1 ? (
                <>
                  {multiplePublishedVersions ? (
                    <>
                      Publish{' '}
                      <strong>
                        {bookComponents[0].title.replace(/<[^>]+>/g, '')}
                      </strong>{' '}
                      as{' '}
                      <StyledSelect
                        className="basic-single"
                        classNamePrefix="select"
                        defaultOptions
                        defaultValue={{
                          value: 'new',
                          label: 'New Published version',
                        }}
                        isDisabled={bookComponents[0].versionName === V1}
                        isSearchable={false}
                        menuPortalTarget={document.body}
                        onChange={selected =>
                          setSelectedValue(selected, bookComponents[0].id)
                        }
                        options={options}
                      />
                    </>
                  ) : (
                    <>
                      {s('confirm.publishBook')}{' '}
                      <strong>
                        {' '}
                        {bookComponents[0].title.replace(/<[^>]+>/g, '')}
                      </strong>
                    </>
                  )}
                </>
              ) : (
                <div>
                  <Selection>
                    <Checkbox
                      checked={applySelectionAll}
                      label="apply selection to all"
                      name="checkbox"
                      onChange={event => {
                        setSelection(event.target.checked)
                      }}
                    />
                  </Selection>
                  <TableLocalData
                    columns={columns}
                    dataTable={bookComponents || []}
                    headerHeight={40}
                    key="book-component-for-publish"
                    noDataMessage="No book components  available"
                    rowHeight={40}
                    selectedRows={selectedRows}
                    setSelectedRows={setSelectedRows}
                  />
                </div>
              )}
            </Body>
          </ModalBody>
          <ModalFooter>
            <Button
              data-test-id="save-book-comp-publish"
              onClick={async () => {
                console.log(selectedOptions)
                debugger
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
