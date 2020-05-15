/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import { Field, FieldArray } from 'formik'
import { TextField as uiTextField, Icon, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import styled from 'styled-components'

const TableHeader = styled.td`
  width: ${props => props.width};
  height: calc(${th('gridUnit')} * 4);
  margin: 2px;
  display: flex;
  align-items: center;
`

const DeleteIcon = styled(Icon)`
  background: #b80d40;
  border-radius: 8px;
`

const ContentRoot = styled.div`
  display: flex;
  flex-direction: column;
`

const Row = styled.tr`
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 30px;
  margin-top: 8px;
  flex-wrap: nowrap;
  align-items: center;
  overflow: hidden;
`

const UiTableField = styled(Field)`
  width: ${props => props.width};
  height: calc(${th('gridUnit')} * 4);
  input {
    margin: 5px;
  }
`

const TextField = styled(uiTextField)`
  margin-bottom: 0 !important;
  width: 100%;
`

const ButtonNew = styled(Button)`
  color: ${th('colorPrimary')};
  border: ${th('borderWidth')} ${th('borderStyle')} ${th('colorPrimary')};
  border-radius: ${th('borderRadius')};
  cursor: pointer;
  background: white;
  margin: 0;
  padding-top: 0;
  padding-bottom: 0;
  height: calc(${th('gridUnit')} * 5);
  width: 100px;
  &:hover {
    background: transparent;
  }
  &:focus {
    background: transparent;
  }
`

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const EditorsList = ({ errors, ...props }) => {
  // todo: add values from parameter
  const [values, setValues] = useState([
    { name: 'Editor 1' },
    { name: 'Editor 2' },
  ])

  const addRow = () => {
    const addedValues = [{ name: '' }, ...values]
    setValues(addedValues)
  }
  const removeItem = (key, item) => {
    // todo: add logic for the database maybe
    if (values.length === 1) {
      setValues([{}])
    } else {
      const removedArray = values.splice(key, 1)
      setValues(removedArray)
    }
  }

  return (
    <ContentRoot>
      <ButtonNew icon="add" primary size="small" onClick={addRow}>
        Add Editor
      </ButtonNew>
      <table>
        <Row>
          <TableHeader width="5px" />
          <TableHeader width="15%">Surname</TableHeader>
          <TableHeader width="15%">Given Name</TableHeader>
          <TableHeader width="15%">Suffix</TableHeader>
          <TableHeader width="10%">Degrees</TableHeader>
          <TableHeader width="15%">Affiliation</TableHeader>
          <TableHeader width="10%">Role</TableHeader>
          <TableHeader width="15%">Email</TableHeader>
        </Row>

        <FieldArray
          name="Editors"
          render={arrayHelpers =>
            values.map((item, index) => (
              <Row>
                <TableHeader width="5px">{index + 1}</TableHeader>
                <TableHeader width="15%">
                  <UiTableField
                    component={TextFieldComponent}
                    name={`Editor[${index}].surname`}
                    placeholder="Surname"
                    value={item.name}
                  />
                </TableHeader>
                <TableHeader width="15%">
                  <UiTableField
                    component={TextFieldComponent}
                    name={`Editor[${index}].givenname`}
                    placeholder="Given name"
                  />
                </TableHeader>
                <TableHeader width="15%">
                  <UiTableField
                    component={TextFieldComponent}
                    name={`Editor[${index}].suffix`}
                    placeholder="suffix"
                  />
                </TableHeader>

                <TableHeader width="10%">
                  <UiTableField
                    component={TextFieldComponent}
                    name={`Editor[${index}].degrees`}
                    placeholder="degrees"
                  />
                </TableHeader>
                <TableHeader width="15%">
                  <UiTableField
                    component={TextFieldComponent}
                    name={`Editor[${index}].affiliation`}
                    placeholder="affiliation"
                  />
                </TableHeader>
                <TableHeader width="10%">
                  <UiTableField
                    component={TextFieldComponent}
                    name={`Editor[${index}].role`}
                    placeholder="role"
                  />
                </TableHeader>
                <TableHeader width="15%">
                  <UiTableField
                    component={TextFieldComponent}
                    name={`Editor[${index}].email`}
                    placeholder="email"
                  />
                </TableHeader>

                <TableHeader width="5px">
                  <DeleteIcon
                    color="#fff"
                    onClick={e => removeItem(index, item)}
                  >
                    trash
                  </DeleteIcon>
                </TableHeader>
              </Row>
            ))
          }
        />
      </table>
    </ContentRoot>
  )
}

export default EditorsList

export default EditorsList
