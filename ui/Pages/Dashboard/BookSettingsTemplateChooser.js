import React, { useContext, useEffect } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { v4 as uuid } from 'uuid'

import { th } from '@pubsweet/ui-toolkit'

import ConstantsContext from '../../../app/constantsContext'
import BookSettings from '../../components/BookSettings'
import Select from '../../components/common/Select'

const Wrapper = styled.div`
  margin: 0 auto;
  max-width: 800px;
  padding-top: 20px;
`

const IsCustomWrapper = styled.div`
  display: flex;
  visibility: ${props => (props.show ? 'visible' : 'hidden')};

  > div {
    background: gray;
    border-radius: 2px;
    color: ${th('colorTextReverse')};
    font-size: ${th('fontSizeBaseVerySmall')};
    margin-left: auto;
    padding: 0 6px;
    text-transform: uppercase;
  }
`

const BookSettingsTemplateChooser = props => {
  const {
    chapterProcessedTemplate,
    wholeBookTemplate,

    className,
    chosenTemplate,
    isEditor,
    isOrgAdmin,
    isSaving,
    isSysAdmin,
    onChooseTemplate,
    saveTemplate,
  } = props

  const { s } = useContext(ConstantsContext)
  const templateType = chosenTemplate

  // Make a new form key after saving, so that the initial values reset
  // and we get correct results of when the form is dirty from formik
  // (compared to the saved data, not the original rendered data)
  const [templateKey, setTemplateKey] = React.useState(null)

  useEffect(() => {
    // only when saving is done, otherwise you get a glitch where the form
    // looks like it was before your changes while in saving state
    // (it would still be functional, but it looks strange)
    if (!isSaving) {
      setTemplateKey(`${templateType}-${uuid()}`)
    }
  }, [chosenTemplate, isSaving])

  const handleTemplateChange = choice => {
    onChooseTemplate(choice.value)
  }

  const handleSave = values => {
    let templateId

    if (templateType === 'chapterProcessed') {
      templateId = chapterProcessedTemplate.id
    }

    if (templateType === 'wholeBook') {
      templateId = wholeBookTemplate.id
    }

    saveTemplate(templateId, templateType, values)
  }

  let initialFormValues
  let isCustom

  if (templateType) {
    if (templateType === 'chapterProcessed') {
      initialFormValues = chapterProcessedTemplate.values
      isCustom = chapterProcessedTemplate.isCustom
    }

    if (templateType === 'wholeBook') {
      initialFormValues = wholeBookTemplate.values
      isCustom = wholeBookTemplate.isCustom
    }
  }

  const submitButtonLabel = `${isCustom ? 'Update' : 'Create'} custom template`

  const templateOptions = [
    {
      value: 'chapterProcessed',
      label: s('book.chapterProcessed'),
    },
    {
      value: 'wholeBook',
      label: s('book.wholeBook'),
    },
  ]

  const templateChooserDefaultValue = templateOptions.find(
    opt => opt.value === templateType,
  )

  return (
    <Wrapper className={className}>
      <IsCustomWrapper show={!!templateType}>
        <div>
          {isCustom ? 'custom organization template' : 'ncbi default template'}
        </div>
      </IsCustomWrapper>

      <Select
        defaultValue={templateChooserDefaultValue}
        disabled={isSaving}
        isSearchable={false}
        label="Template"
        onChange={handleTemplateChange}
        options={templateOptions}
        placeholder="Choose a type of template"
      />

      {templateType && (
        <BookSettings
          initialFormValues={initialFormValues}
          isEditor={isEditor}
          isOrgAdmin={isOrgAdmin}
          isSaving={isSaving}
          isSysAdmin={isSysAdmin}
          key={templateKey}
          onSubmit={handleSave}
          showSubmitButton
          submitButtonLabel={submitButtonLabel}
          type={templateType}
          variant="template"
        />
      )}
    </Wrapper>
  )
}

BookSettingsTemplateChooser.propTypes = {
  chapterProcessedTemplate: PropTypes.shape({
    id: PropTypes.string,
    isCustom: PropTypes.bool.isRequired,
    /* eslint-disable-next-line react/forbid-prop-types */
    values: PropTypes.object.isRequired,
  }).isRequired,

  wholeBookTemplate: PropTypes.shape({
    id: PropTypes.string,
    isCustom: PropTypes.bool.isRequired,
    /* eslint-disable-next-line react/forbid-prop-types */
    values: PropTypes.object.isRequired,
  }).isRequired,

  isEditor: PropTypes.bool.isRequired,
  isOrgAdmin: PropTypes.bool.isRequired,
  isSysAdmin: PropTypes.bool.isRequired,
  onChooseTemplate: PropTypes.func.isRequired,
  saveTemplate: PropTypes.func.isRequired,

  chosenTemplate: PropTypes.string,
  isSaving: PropTypes.bool,
}

BookSettingsTemplateChooser.defaultProps = {
  chosenTemplate: null,
  isSaving: false,
}

export default BookSettingsTemplateChooser
