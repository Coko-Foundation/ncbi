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

              <>
                {values.metadata.author.map((item, index) => (
                  <Row>
                    <TableHeader width="5px">{index + 1}</TableHeader>
                    <TableHeader width="15%">
                      <UiTableField
                        name={`metadata.author[${index}].id`}
                        type="hidden"
                      />

                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].surname`}
                        placeholder="Surname"
                      />
                    </TableHeader>
                    <TableHeader width="15%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].givenName`}
                        placeholder="Given name"
                      />
                    </TableHeader>
                    <TableHeader width="15%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].suffix`}
                        placeholder="Suffix"
                      />
                    </TableHeader>

                    <TableHeader width="10%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].degrees`}
                        placeholder="Degrees"
                      />
                    </TableHeader>
                    <TableHeader width="15%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].affiliation`}
                        placeholder="Affiliation"
                      />
                    </TableHeader>
                    <TableHeader width="10%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].role`}
                        placeholder="Role"
                      />
                    </TableHeader>
                    <TableHeader width="15%">
                      <UiTableField
                        component={TextFieldComponent}
                        name={`metadata.author[${index}].email`}
                        placeholder="Email"
                      />
                    </TableHeader>

                    <TableHeader width="5px">
                      <DeleteIcon
                        color="#fff"
                        onClick={() => {
                          arrayHelpers.remove(index)
                        }}
                      >
                        trash
                      </DeleteIcon>
                    </TableHeader>
                  </Row>
                ))}
              </>
            </table>
          </>
        )}
      />
    </ContentRoot>
  )
}

export default AuthorsList
