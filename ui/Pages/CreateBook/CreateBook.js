import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'

import { Steps } from '@pubsweet/ui'
// import { grid, th } from '@pubsweet/ui-toolkit'

import { Spinner } from '../../components/common'
import StepOne from './StepOne'
import BookSettings from '../../components/BookSettings'

// #region styled
const Wrapper = styled.div`
  padding: 30px 20px 50px 20px;
  /* display: flex; */
  /* flex-direction: column; */
  /* height: 100%; */
`

const StepsWrapper = styled.div`
  margin: 0 auto 30px auto;
  max-width: 600px;
`

const Main = styled.div`
  /* flex-grow: 1; */
  /* height: 100%; */
`
// #endregion styled

const CreateBook = props => {
  const {
    className,

    // initial data
    acceptedWorkflows,
    collectionOptions,
    currentStep,
    showFundedContentType,

    // second step (after creation)
    bookType,
    workflow,
    stepTwoInitialValues,

    // submit methods
    createBook,
    updateBookSettings,

    // loading states
    loading,
    isSaving,

    // permissions
    isEditor,
    isOrgAdmin,
    isSysAdmin,
  } = props

  if (loading) return <Spinner pageLoader />

  return (
    <Wrapper className={className}>
      <StepsWrapper>
        <Steps currentStep={currentStep}>
          <Steps.Step title="Create book" />
          <Steps.Step title="Book settings" />
        </Steps>
      </StepsWrapper>

      <Main>
        {isSaving && <Spinner pageLoader />}

        {!isSaving && currentStep === 0 && (
          <StepOne
            acceptedWorkflows={acceptedWorkflows}
            collectionOptions={collectionOptions}
            onSubmit={createBook}
            showFundedContentType={showFundedContentType}
          />
        )}

        {!isSaving && currentStep === 1 && (
          <BookSettings
            // collectionOptions
            // contentType
            // inCollection
            // inFundedCollection
            // publisherOptions
            initialFormValues={stepTwoInitialValues}
            isEditor={isEditor}
            isOrgAdmin={isOrgAdmin}
            isSysAdmin={isSysAdmin}
            onSubmit={updateBookSettings}
            showSubmitButton
            submitButtonLabel="Save"
            type={bookType}
            variant="newBook"
            workflow={workflow}
          />
        )}
      </Main>
    </Wrapper>
  )
}

CreateBook.propTypes = {
  acceptedWorkflows: PropTypes.arrayOf(PropTypes.oneOf(['pdf', 'xml', 'word'])),
  collectionOptions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
    }),
  ).isRequired,
  currentStep: PropTypes.number.isRequired,
  showFundedContentType: PropTypes.bool.isRequired,

  createBook: PropTypes.func.isRequired,
  updateBookSettings: PropTypes.func.isRequired,

  bookType: PropTypes.oneOf(['chapterProcessed', 'wholeBook']),
  workflow: PropTypes.oneOf(['word', 'xml', 'pdf']),
  /* eslint-disable-next-line react/forbid-prop-types */
  stepTwoInitialValues: PropTypes.object,

  loading: PropTypes.bool,
  isSaving: PropTypes.bool,

  isEditor: PropTypes.bool.isRequired,
  isOrgAdmin: PropTypes.bool.isRequired,
  isSysAdmin: PropTypes.bool.isRequired,
}

CreateBook.defaultProps = {
  acceptedWorkflows: [],
  bookType: null,
  workflow: null,
  stepTwoInitialValues: null,

  loading: false,
  isSaving: false,
}

export default CreateBook
