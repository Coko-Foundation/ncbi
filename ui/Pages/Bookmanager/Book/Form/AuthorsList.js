/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */
import React from 'react'
import { Field, FieldArray } from 'formik'
import { TextField as uiTextField, Icon, Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

import styled from 'styled-components'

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
  width: 100%;
  display: flex;
  flex-flow: row nowrap;
  font-family: ${props => props.theme.fontInterface};
  align-items: center;
`

const RowItemCounter = styled.div`
  display: flex;
  flex-flow: row nowrap;
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 1%;
  height: 36px;
  align-items: center;
`

const RowItemDelete = styled.div`
  display: flex;
  flex-flow: row nowrap;
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 3%;
`

const RowItem = styled.div`
  display: flex;
  flex-flow: row nowrap;
  flex-grow: 1;
  flex-basis: 0;
  padding: 0.5em;
  word-break: break-word;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0px;
  white-space: nowrap;
  height: 36px;
`

const UiTableField = styled(Field)`
  width: ${props => props.width};
  height: calc(${th('gridUnit')} * 4);
  display: flex;
  flex-flow: row wrap;
  border: 1px solid red;
  /* di splay: block !important; */
  max-width: 100% !important;
  input {
    margin: 5px !important;
    display: block !important;
    max-width: 100% !important;
    border: 1px solid red;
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
            <ButtonNew
              data-test-id={`add${formName}`}
              icon="add"
              onClick={() => arrayHelpers.push({ givenName: '', surname: '' })}
              primary
              size="small"
            >
              Add {formName}
            </ButtonNew>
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
                <FlexRow>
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
                      trash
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
