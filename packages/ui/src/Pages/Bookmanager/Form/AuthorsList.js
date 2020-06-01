/* eslint-disable react/prop-types */
import React from 'react'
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
const FlexColumn = styled.div`
  display: flex;
  flex-direction: column;
`

const FlexRow = styled.div`
  display: flex;
  font-family: ${props => props.theme.fontInterface};
  align-content: stretch;
  justify-content: space-between;
`

const RowItem = styled.div`
  width: ${props => props.width};
  align-items: center;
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

const AuthorsList = ({ values, errors }) => {
  // eslint-disable-next-line no-unused-expressions
  values.metadata.author.length < 1
    ? values.metadata.author.push({ surname: '' })
    : null
  return (
    <ContentRoot>
      <FieldArray
        name="metadata.author"
        render={arrayHelpers => (
          <>
            <ButtonNew
              icon="add"
              onClick={() =>
                arrayHelpers.unshift({ surname: '', givenName: '' })
              }
              primary
              size="small"
            >
              Add Author
            </ButtonNew>
            <FlexColumn>
              <FlexRow>
                <RowItem width="5px" />
                <RowItem width="15%">Surname</RowItem>
                <RowItem width="15%">Given name</RowItem>
                <RowItem width="10%">Suffix</RowItem>
                <RowItem width="10%">Degrees</RowItem>
                <RowItem width="15%">Affiliation</RowItem>
                <RowItem width="10%">Role</RowItem>
                <RowItem width="15%">Email</RowItem>
              </FlexRow>

              <>
                {values.metadata.author.map((item, index) => (
                  <FlexRow>
                    <RowItem width="5px">{index + 1}</RowItem>
                    <RowItem width="15%">
                      <UiTableField
                        name={`metadata.author[${index}].id`}
                        type="hidden"
                      />

                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].surname`}
                        placeholder="Surname"
                      />
                    </RowItem>
                    <RowItem width="15%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].givenName`}
                        placeholder="Given name"
                      />
                    </RowItem>
                    <RowItem width="10%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].suffix`}
                        placeholder="Suffix"
                      />
                    </RowItem>

                    <RowItem width="10%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].degrees`}
                        placeholder="Degrees"
                      />
                    </RowItem>
                    <RowItem width="15%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].affiliation`}
                        placeholder="Affiliation"
                      />
                    </RowItem>
                    <RowItem width="10%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].role`}
                        placeholder="Role"
                      />
                    </RowItem>
                    <RowItem width="15%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].email`}
                        placeholder="Email"
                      />
                    </RowItem>

                    <RowItem width="5px">
                      <DeleteIcon
                        color="#fff"
                        onClick={() => {
                          arrayHelpers.remove(index)
                        }}
                      >
                        trash
                      </DeleteIcon>
                    </RowItem>
                  </FlexRow>
                ))}
              </>
            </FlexColumn>
          </>
        )}
      />
    </ContentRoot>
  )
}

export default AuthorsList
