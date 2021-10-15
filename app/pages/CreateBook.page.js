import React, { useContext, useEffect, useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import { useHistory, useParams } from 'react-router-dom'

import CurrentUserContext from '../userContext'
import useMenu from '../../ui/common/useMenu'
import CreateBookUI from '../../ui/Pages/CreateBook/CreateBook'
import { ConfirmCreateBookStepOne } from '../../ui/modals'
import { Notification } from '../../ui/components'
import {
  CREATE_BOOK,
  GET_ORGANIZATION,
  UPDATE_BOOK,
} from '../graphql/createBook'
import { bookSettingsToBookAPI, bookAPIToBookSettings } from './_helpers'

const CreateBook = props => {
  const history = useHistory()
  const { organizationId } = useParams()
  const { currentUser } = useContext(CurrentUserContext)

  const [currentStep, setCurrentStep] = useState(0)
  const [workflow, setWorkflow] = useState(null)
  const [bookType, setBookType] = useState(null)
  const [bookId, setBookId] = useState(null)
  const [stepTwoInitialValues, setStepTwoInitialValues] = useState(null)
  const [showConfimationModal, setShowConfirmationModal] = useState(false)
  const [createBookValues, setCreateBookValues] = useState(null)

  // QUERIES

  const { loading, data } = useQuery(GET_ORGANIZATION, {
    variables: { id: organizationId },
  })

  const organization = data?.getOrganisation

  const [createBook, { loading: isSavingCreate }] = useMutation(CREATE_BOOK)

  const createBookFn = values => {
    const transformed = {
      title: values.title,
      workflow: values.conversionWorkflow,
      organisationId: organization.id,
      collectionId: values.collection,
      // fundedContentType
      settings: {
        chapterIndependently: values.submissionType === 'individualChapters',
        publisher: values.publisher,
      },
    }

    return createBook({
      variables: {
        input: transformed,
      },
    })
      .then(createBookResponse => {
        const responseData = createBookResponse.data.createBook
        const { id, settings, workflow: responseWorkflow } = responseData

        const responseBookType = settings.chapterIndependently
          ? 'chapterProcessed'
          : 'wholeBook'

        setBookId(id)
        setBookType(responseBookType)
        setWorkflow(responseWorkflow)
        setCurrentStep(1)
        setStepTwoInitialValues(bookAPIToBookSettings(responseData))
      })
      .catch(err => {
        console.error(err)

        Notification({
          message: `Could not create book: ${err.message}`,
          type: 'danger',
          title: 'Error',
        })
      })
  }

  const [updateBook, { loading: isSavingUpdate }] = useMutation(UPDATE_BOOK)

  const updateBookSettingsFn = values => {
    const input = bookSettingsToBookAPI(values)

    updateBook({
      variables: {
        id: bookId,
        input,
      },
    })
      .then(response => {
        const responseData = response.data.updateBook

        const {
          settings,
          bookComponents,
          workflow: responseWorkflow,
        } = responseData

        if (
          ['xml', 'pdf'].includes(responseWorkflow) &&
          !settings.chapterIndependently &&
          bookComponents.length > 0
        ) {
          const bookComponentId = bookComponents[0].bookComponentVersionId
          history.push(`bookmanager/${bookId}/${bookComponentId}`)
        } else {
          history.push(`bookmanager/${bookId}`)
        }
      })
      .catch(err => {
        console.error(err)

        Notification({
          message: `Could not update book: ${err.message}`,
          type: 'danger',
          title: 'Error',
        })
      })
  }

  // AUTH

  const {
    editorForOrganisation,
    orgAdminForOrganisation,
    isSysAdmin,
  } = currentUser.auth

  const isOrgAdmin = orgAdminForOrganisation.includes(organization?.id)
  const isEditor = editorForOrganisation.includes(organization?.id)

  const canViewPage = isSysAdmin || isOrgAdmin || isEditor

  if (!canViewPage)
    return 'You do not have sufficient permissions to view this page'

  // MENU

  const setPageMenu = useMenu()

  useEffect(() => {
    setPageMenu({
      payload: {
        page: [<strong key="title">{organization?.name}</strong>],
        pushRightAfter: 2,
      },
      type: 'update',
    })
  }, [organization])

  // UI

  let acceptedWorkflows,
    showFundedContentType,
    publisherOptions,
    collectionOptions

  if (organization) {
    acceptedWorkflows = ['pdf', 'word', 'xml'].filter(
      wf => organization.settings[wf],
    )

    showFundedContentType = organization.settings.collections.funded

    publisherOptions = organization.publisherOptions.map(publisher => ({
      value: publisher.id,
      label: publisher.name,
    }))

    collectionOptions = organization.collections.map(collection => ({
      value: collection.id,
      label: collection.title,
    }))
  }

  const handleClickNext = values => {
    setShowConfirmationModal(true)
    setCreateBookValues(values)
  }

  const handleClickConfirm = () => {
    createBookFn(createBookValues)

    setShowConfirmationModal(false)
    setCreateBookValues(null)
  }

  const handleClickCancelModal = () => {
    setShowConfirmationModal(false)
  }

  return (
    <>
      <CreateBookUI
        acceptedWorkflows={acceptedWorkflows}
        bookType={bookType}
        collectionOptions={collectionOptions}
        createBook={handleClickNext}
        currentStep={currentStep}
        isEditor={isEditor}
        isOrgAdmin={isOrgAdmin}
        isSaving={isSavingCreate || isSavingUpdate}
        isSysAdmin={isSysAdmin}
        loading={loading}
        organizationId={organizationId}
        publisherOptions={publisherOptions}
        showFundedContentType={showFundedContentType}
        stepTwoInitialValues={stepTwoInitialValues}
        updateBookSettings={updateBookSettingsFn}
        workflow={workflow}
      />

      <ConfirmCreateBookStepOne
        isOpen={showConfimationModal}
        onClickCancel={handleClickCancelModal}
        onClickSuccess={handleClickConfirm}
      />
    </>
  )
}

CreateBook.propTypes = {}

CreateBook.defaultProps = {}

export default CreateBook
