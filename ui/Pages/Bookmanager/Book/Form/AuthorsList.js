/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */

/* stylelint-disable declaration-no-important */

import React from 'react'
import styled from 'styled-components'
import { Field, FieldArray } from 'formik'
import { v4 as uuid } from 'uuid'

import { TextField as uiTextField, Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import { Button } from '../../../../components'

const DeleteIcon = styled(Icon)`
  background: #b80d40;
  border-radius: 8px;
`

const ContentRoot = styled.div`
  display: flex;
  flex-direction: column;
`

const FlexColumn = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const FlexRow = styled.div`
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  font-family: ${props => props.theme.fontInterface};
  width: 100%;
`

const RowItemCounter = styled.div`
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  height: 36px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 1%;
  word-break: break-word;
`

const RowItemDelete = styled.div`
  display: flex;
  flex-flow: row nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 3%;
  word-break: break-word;
`

const RowItem = styled.div`
  display: flex;
  flex-basis: 0;
  flex-flow: row nowrap;
  flex-grow: 1;
  height: 36px;
  min-width: 0px;
  overflow: hidden;
  padding: 0.5em;
  text-overflow: ellipsis;
  white-space: nowrap;
  word-break: break-word;
`

const UiTableField = styled(Field)`
  border: 1px solid red;
  display: flex;
  flex-flow: row wrap;
  height: calc(${th('gridUnit')} * 4);
  max-width: 100% !important;
  width: ${props => props.width};

  input {
    border: 1px solid red;
    display: block !important;
    margin: 5px !important;
    max-width: 100% !important;
  }
`

const TextField = styled(uiTextField)`
  margin-bottom: 0 !important;
  width: 100%;
`

const TextFieldComponent = ({ field, form, ...props }) => (
  <TextField {...field} {...props} />
)

const AuthorsList = ({ values, errors, type, key }) => {
  let name = 'metadata.author'
  let formName = 'Author'
  let arrayValues = values.metadata.author || []

  if (type === 'editor') {
    values.metadata.editor.length < 1
      ? values.metadata.editor.push({ surname: '' })
      : null

    name = 'metadata.editor'
    formName = 'Editor'
    arrayValues = values.metadata.editor || []
  } else {
    values.metadata.author.length < 1
      ? values.metadata.author.push({ surname: '' })
      : null
  }

  return (
    <ContentRoot>
      <FieldArray
        key={key}
        name={name}
        render={arrayHelpers => (
          <>
            <Button
              data-test-id={`add${formName}`}
              icon="add"
              onClick={() => arrayHelpers.push({ givenName: '', surname: '' })}
              status="primary"
            >
              Add {formName}
            </Button>
            <br />
            <FlexColumn>
              <FlexRow>
                <RowItemCounter />
                <RowItem>Surname</RowItem>
                <RowItem>Given name</RowItem>
                <RowItem>Suffix</RowItem>
                <RowItem>Degrees</RowItem>
                <RowItem>Affiliation</RowItem>
                <RowItem>Role</RowItem>
                <RowItem>Email</RowItem>
                <RowItemDelete />
              </FlexRow>
              {arrayValues.map((item, index) => (
                <FlexRow key={uuid()}>
                  <RowItemCounter>{index + 1}</RowItemCounter>
                  <RowItem>
                    <UiTableField name={`${name}[${index}].id`} type="hidden" />

                    <UiTableField
                      component={TextFieldComponent}
                      name={`${name}[${index}].surname`}
                      placeholder="Surname"
                    />
                  </RowItem>
                  <RowItem>
                    <UiTableField
                      component={TextFieldComponent}
                      name={`${name}[${index}].givenName`}
                      placeholder="Given name"
                    />
                  </RowItem>
                  <RowItem>
                    <UiTableField
                      component={TextFieldComponent}
                      name={`${name}[${index}].suffix`}
                      placeholder="Suffix"
                    />
                  </RowItem>
                  <RowItem>
                    <UiTableField
                      component={TextFieldComponent}
                      name={`${name}[${index}].degrees`}
                      placeholder="Degrees"
                    />
                  </RowItem>
                  <RowItem>
                    <UiTableField
                      component={TextFieldComponent}
                      name={`${name}[${index}].affiliation`}
                      placeholder="Affiliation"
                    />
                  </RowItem>
                  <RowItem>
                    <UiTableField
                      component={TextFieldComponent}
                      name={`${name}[${index}].role`}
                      placeholder="Role"
                    />
                  </RowItem>
                  <RowItem>
                    <UiTableField
                      component={TextFieldComponent}
                      name={`${name}[${index}].email`}
                      placeholder="Email"
                    />
                  </RowItem>
                  <RowItemDelete>
                    <DeleteIcon
                      color="#fff"
                      onClick={() => {
                        arrayHelpers.remove(index)
                      }}
                    >
                      trash-2
                    </DeleteIcon>
                  </RowItemDelete>
                </FlexRow>
              ))}
            </FlexColumn>
          </>
        )}
      />
    </ContentRoot>
  )
}

export default AuthorsList
