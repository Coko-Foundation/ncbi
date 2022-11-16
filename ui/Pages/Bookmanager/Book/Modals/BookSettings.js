/* eslint-disable react/prop-types */
import React, { useContext, useState, useRef } from 'react'
import { useMutation } from '@apollo/client'
import styled from 'styled-components'

import { th, darken } from '@pubsweet/ui-toolkit'
import DisplayInlineEditor from '../../../../components/wax/DisplayInlneEditor'

import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Button,
  FixedLoader,
  Notification,
} from '../../../../components'

import BookSettingsForm from '../../../../components/BookSettings'
import {
  bookAPIToBookSettings,
  bookSettingsToBookAPI,
} from '../../../../../app/pages/_helpers'
import CurrentUserContext from '../../../../../app/userContext'
import query from '../../graphql'
import PermissionsGate from '../../../../common/PermissionsGate'

const BookTitle = styled.span`
  color: ${darken('colorPrimary', 0.5)};
  font-family: ${th('fontInterface')};
`

export default ({ book, collectionOptions }) => {
  const [modalIsOpen, setIsOpen] = useState(false)
  const formRef = useRef(null)
  const { currentUser } = useContext(CurrentUserContext)

  const organizationId = book.organisation.id

  const {
    orgAdminForOrganisation,
    editorForOrganisation,
    isSysAdmin,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organizationId)
  const isEditor = editorForOrganisation.includes(organizationId)

  const { workflow } = book

  const bookType = book.settings.chapterIndependently
    ? 'chapterProcessed'
    : 'wholeBook'

  const initialFormValues = bookAPIToBookSettings(book)

  const publisherOptions = book.organisation.publisherOptions.map(
    publisher => ({
      value: publisher.id,
      label: publisher.name,
    }),
  )

  const inCollection = !!book.collection
  const inFundedCollection = book.collection?.collectionType === 'funded'

  const [updateBook, { loading }] = useMutation(query.UPDATE_BOOK)

  const handleClickButton = () => {
    setIsOpen(true)
  }

  const handleClickCancel = () => {
    setIsOpen(false)
  }

  const handleClickSave = () => {
    formRef.current.handleSubmit()
  }

  const handleSubmit = values => {
    const toSend = bookSettingsToBookAPI(values)

    delete toSend.workflow

    updateBook({
      refetchQueries: [
        {
          query: query.GET_BOOK,
          variables: {
            id: book.id,
            input: {
              skip: 0,
              sort: { direction: 'asc', field: ['username'] },
              take: 10,
            },
          },
        },
      ],
      variables: { id: book.id, input: toSend },
    })
      .then(() => {
        setIsOpen(false)
      })
      .catch(res => {
        console.error(res)

        Notification({
          message: `Could not update - ${res.message}`,
          type: 'danger',
          title: 'Error',
        })
      })
  }

  const closeModal = () => {
    setIsOpen(false)
  }

  return (
    <>
      <Button
        data-test-id="bookSettings"
        onClick={handleClickButton}
        outlined
        status="primary"
      >
        Settings
      </Button>

      <Modal isOpen={modalIsOpen} onClose={closeModal}>
        <ModalHeader hideModal={closeModal}>
          Settings:
          <BookTitle>
            <DisplayInlineEditor content={book.title} />
          </BookTitle>
        </ModalHeader>

        <ModalBody>
          <PermissionsGate
            errorProps={{ readonly: true }}
            scopes={['edit-book-settings']}
          >
            <BookSettingsForm
              collectionOptions={collectionOptions}
              inCollection={inCollection}
              inFundedCollection={inFundedCollection}
              initialFormValues={initialFormValues}
              innerRef={formRef}
              isEditor={isEditor}
              isOrgAdmin={isOrgAdmin}
              isSysAdmin={isSysAdmin}
              onSubmit={handleSubmit}
              publisherOptions={publisherOptions}
              type={bookType}
              variant="bookSettings"
              workflow={workflow}
            />
          </PermissionsGate>
        </ModalBody>

        <ModalFooter>
          <PermissionsGate scopes={['edit-book-settings']}>
            <Button
              data-test-id="save-book-settings"
              disabled={loading}
              loading={loading}
              onClick={handleClickSave}
              status="primary"
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </PermissionsGate>
          <Button
            data-test-id="cancel-book-metadata"
            onClick={handleClickCancel}
            outlined
            status="primary"
          >
            {loading ? 'Close' : 'Cancel'}
          </Button>
        </ModalFooter>
      </Modal>

      {loading && <FixedLoader title="Saving book settings..." />}
    </>
  )
}
