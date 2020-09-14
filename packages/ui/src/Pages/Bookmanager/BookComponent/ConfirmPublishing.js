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
  TableWithToolbar,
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

const isVersionHigherOne = bookComponents => {
  const foundIndex = bookComponents.findIndex(
    bc => parseInt(bc.versionName, 10) > 1,
  )

  return foundIndex >= 0
}

const ExplainerText = ({ multiplePublishedVersions, bookComponents }) =>
  multiplePublishedVersions &&
  isVersionHigherOne(bookComponents) && (
    <>
      <p>
        Publishing as a replacement updates your chapter on Bookshelf with the
        revisions you've made. The previous version will no longer be accessible
        on Bookshelf. <br />
        Publishing as a new published version creates a new version of your
        chapter on Bookshelf that contains your substantive updates. Previous
        versions will also be accessible on Bookshelf since they are part of the
        scientific record.
      </p>
      <hr />
    </>
  )

let latestSelection = { label: 'New Published version', value: 'new' }

export default ({ book, bookComponents, setBookComponentStatus, ...props }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const [applySelectionAll, setSelection] = useState(false)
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

  const multiplePublishedVersions =
    book?.settings?.multiplePublishedVersions || false

  const options = [
    { label: 'New Published version', value: 'new' },
    { label: 'Replacement', value: 'replacement' },
  ]

  const columns = [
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
  ]

  if (multiplePublishedVersions && isVersionHigherOne(bookComponents)) {
    columns.push({
      cellRenderer: () => ({ cellData, rowData, rowIndex }) =>
        multiplePublishedVersions && isVersionHigherOne([rowData]) ? (
          <StyledSelect
            cacheOptions
            className="basic-single"
            classNamePrefix="select"
            defaultOptions
            isSearchable={false}
            menuPortalTarget={document.body}
            name="search"
            onChange={selected => {
              latestSelection = selected
              if (applySelectionAll) {
                selectedOptions.map(sel => {
                  sel.option = options.find(opt => opt.value === selected.value)
                  return sel
                })
              } else {
                selectedOptions[rowIndex].option = options.find(
                  opt => opt.value === selected.value,
                )
              }

              setSelectedOptions([...selectedOptions])
            }}
            options={[...options]}
            value={cellData}
          />
        ) : null,
      dataKey: 'option',
      disableSort: true,
      label: 'Publish as',
      width: multiplePublishedVersions ? 550 : '0',
    })
  }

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
      <StyledModal
        isOpen={modalIsOpen}
        style={{
          overlay: { zIndex: 1 },
        }}
      >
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
              <ExplainerText
                bookComponents={bookComponents}
                multiplePublishedVersions={multiplePublishedVersions}
              />
              {bookComponents.length === 1 ? (
                <>
                  {multiplePublishedVersions &&
                  isVersionHigherOne(bookComponents) ? (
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
                          label: 'New Published version',
                          value: 'new',
                        }}
                        isSearchable={false}
                        menuPortalTarget={document.body}
                        onChange={selected => {
                          latestSelection = selected
                          selectedOptions[0].option = options.find(
                            opt => opt.value === selected.value,
                          )
                          setSelectedOptions([...selectedOptions])
                        }}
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
                  {multiplePublishedVersions &&
                    isVersionHigherOne(bookComponents) && (
                      <Selection>
                        <Checkbox
                          checked={applySelectionAll}
                          label="apply selection to all"
                          name="checkbox"
                          onChange={event => {
                            selectedOptions.map(selected => {
                              selected.option = options.find(
                                opt => opt.value === latestSelection.value,
                              )

                              return selected
                            })
                            setSelectedOptions([...selectedOptions])
                            setSelection(event.target.checked)
                          }}
                        />
                      </Selection>
                    )}
                  <TableWithToolbar
                    selected={selectedOptions.map(sel => sel.id)}
                  >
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
