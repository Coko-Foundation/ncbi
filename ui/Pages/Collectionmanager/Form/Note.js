/* eslint-disable react/prop-types */
import React, { useContext } from 'react'
import { cloneDeep } from 'lodash'
import styled from 'styled-components'

import { grid, th } from '@pubsweet/ui-toolkit'

import { RightAlign } from '../../../components/common'
import ConstantsContext from '../../../../app/constantsContext'
import {
  EditorComponent as Editor,
  SelectComponent as Select,
  TextFieldComponent as UITextField,
  ToggleComponent as UIToggle,
} from '../../../components/FormElements/FormikElements'
import Button from '../../../components/common/Button'

const Note = styled.div`
  > div {
    margin-bottom: ${grid(2)};
  }
`

const Notes = styled.div`
  > div:not(:last-child) {
    border-bottom: 1px solid ${th('colorBorder')};
    margin-bottom: ${grid(4)};
    padding-bottom: ${grid(3)};
  }
`

const TextField = styled(UITextField)`
  margin: 0;
`

const Toggle = styled(UIToggle)`
  max-width: 500px;
`

const typeOptions = [
  { label: 'Disclaimer', value: 'disclaimer' },
  { label: 'Author notes', value: 'author-notes' },
  { label: 'Editorial notes', value: 'editorial-notes' },
  { label: 'Generic', value: 'generic' },
  { label: 'Funder courtesy note', value: 'courtesy-note' },
  { label: 'None', value: 'none' },
]

const NotesContainer = props => {
  const { remove, form, name, disabled } = props

  const arrayValues = cloneDeep(form.values.notes || [])
  const { s } = useContext(ConstantsContext)

  return (
    <Notes>
      {arrayValues.map((note, index) => {
        const noteName = `${name}[${index}]`
        const noteValue = form.values[name][index]

        const handleRemove = () => remove(index)

        const handleTypeChange = option => {
          const newNoteValue = {
            ...noteValue,
            type: option.value,
          }

          if (option.value === 'courtesy-note') {
            newNoteValue.applyNotePdf = false
          }

          form.setFieldValue(noteName, newNoteValue)
        }

        return (
          /* eslint-disable-next-line react/no-array-index-key */
          <Note key={index}>
            <Select
              disabled={disabled}
              field={{
                name: `${noteName}.type`,
                value: noteValue.type,
              }}
              form={form}
              label="Type"
              onChange={handleTypeChange}
              options={typeOptions}
              placeholder={s('form.selectTypeNote')}
              required
            />

            <TextField
              disabled={disabled}
              field={{
                name: `${noteName}.title`,
                value: noteValue.title,
              }}
              form={form}
              label={s('form.title')}
            />

            <Editor
              disabled={disabled}
              editorType="notes"
              field={{
                name: `${noteName}.description`,
                value: noteValue.description,
              }}
              form={form}
              key={disabled}
              label="Description"
              required
            />

            {noteValue.type === 'courtesy-note' && (
              <Toggle
                description={s(
                  'fieldDescriptions.metadataForm.applyToPDFBooks',
                )}
                disabled={disabled}
                field={{
                  name: `${noteName}.applyNotePdf`,
                  value: noteValue.applyNotePdf,
                }}
                form={form}
                label={s('form.applyToPDFBooksCollection')}
                locked
                lockPosition="left"
              />
            )}

            <RightAlign>
              <Button
                disabled={disabled}
                icon="trash-2"
                onClick={handleRemove}
                status="danger"
              >
                Delete Note
              </Button>
            </RightAlign>
          </Note>
        )
      })}
    </Notes>
  )
}

export default NotesContainer
