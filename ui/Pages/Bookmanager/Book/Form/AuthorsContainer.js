/* eslint-disable import/prefer-default-export */
/* eslint-disable no-unused-expressions */
/* eslint-disable react/prop-types */

import React from 'react'
import {
  // Field,
  FieldArray,
} from 'formik'
import {
  // TextField as uiTextField,
  // Icon,
  Button,
} from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
// import update from 'immutability-helper'
import styled from 'styled-components'
import Card from './Card'

// region styled components
const style = {
  width: '100%',
}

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
  min-width: 50px;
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
// endregion

export const AuthorsContainer = ({ values, errors, type, key }) => {
  let name = 'metadata.author'
  let formName = 'Author'
  let arrayValues = values.metadata.author || []
  const emptyRow = {
    __typename: '',
    id: '',
    surname: '',
    givenName: '',
    suffix: '',
    degrees: '',
    affiliation: '',
    role: '',
    email: '',
  }
  if (type === 'editor') {
    values.metadata.editor.length < 1
      ? values.metadata.editor.push(emptyRow)
      : null
    name = 'metadata.editor'
    formName = 'Editor'
    arrayValues = values.metadata.editor || []
  } else {
    values.metadata.author.length < 1
      ? values.metadata.author.push(emptyRow)
      : null
  }

  return (
    <div style={style}>
      <ContentRoot>
        <FieldArray
          key={key}
          name={name}
          render={arrayHelpers => {
            const moveCard = (dragIndex, hoverIndex) => {
              arrayHelpers.swap(dragIndex, hoverIndex)
            }
            return (
              <>
                <ButtonNew
                  data-test-id="addAuthor"
                  icon="add"
                  onClick={() => arrayHelpers.push(emptyRow)}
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
                    <Card
                      arrayHelpers={arrayHelpers}
                      formName={formName}
                      id={item.id}
                      index={index}
                      item={item}
                      key={item.id || name + index}
                      moveCard={moveCard}
                      name={name}
                    />
                  ))}
                </FlexColumn>
              </>
            )
          }}
        />
      </ContentRoot>
    </div>
  )
}
