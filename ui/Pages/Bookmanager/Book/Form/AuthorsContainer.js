/* eslint-disable react/prop-types */
/* eslint-disable import/prefer-default-export */
/* eslint-disable no-unused-expressions */
import React from 'react'
import { FieldArray } from 'formik'
import styled from 'styled-components'
import { cloneDeep } from 'lodash'
import Card from './Card'
import { IconButton } from '../../../../components'

const style = {
  width: '100%',
}
const Flex = styled.div`
  display: flex;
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
  min-width: 50px;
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

// #endregion

export const AuthorsContainer = ({ values, type, key }) => {
  const formValues = cloneDeep(values)
  let name = 'metadata.author'
  let formName = 'Author'
  let arrayValues = cloneDeep(
    formValues?.metadata?.author || formValues?.metadata?.editor || [],
  )
  const emptyRow = {
    __typename: '',
    affiliation: '',
    degrees: '',
    email: '',
    givenName: '',
    id: '',
    role: '',
    suffix: '',
    surname: '',
  }
  if (type === 'editor') {
    !formValues?.metadata?.editor?.length
      ? formValues.metadata.editor.push(emptyRow)
      : null
    name = 'metadata.editor'
    formName = 'Editor'
    arrayValues = formValues?.metadata?.editor || []
  } else {
    formValues?.metadata?.author.length < 1
      ? formValues.metadata.author.push(emptyRow)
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
                <Flex>
                  <IconButton
                    data-test-id="addAuthor"
                    icon="plus"
                    onClick={() => arrayHelpers.push(emptyRow)}
                    primary
                    size="small"
                  >
                    Add {formName}
                  </IconButton>
                </Flex>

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
