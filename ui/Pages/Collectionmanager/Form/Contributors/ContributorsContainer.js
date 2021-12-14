/* eslint-disable react/prop-types */
import React from 'react'
import { FieldArray } from 'formik'
import styled from 'styled-components'
import { cloneDeep } from 'lodash'

import { grid } from '@pubsweet/ui-toolkit'

import Row from './Row'

const Wrapper = styled.div``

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
  align-items: left;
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
  padding-top: 0;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 1%;
  word-break: break-word;
`

const RowItem = styled.div`
  align-self: center;
  display: flex;
  flex-flow: row nowrap;
  font-weight: bold;
  margin-right: ${grid(1)};
  min-width: 176px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  word-break: break-word;
`

// #endregion

const ContributorsContainer = ({ contributors, disabled, name, columns }) => {
  const arrayValues = cloneDeep(contributors || [])

  return (
    <Wrapper>
      <ContentRoot>
        <FieldArray
          key="contributors-header"
          name={name}
          render={arrayHelpers => {
            const moveCard = (dragIndex, hoverIndex) => {
              arrayHelpers.swap(dragIndex, hoverIndex)
            }

            return (
              <FlexColumn>
                <FlexRow>
                  <RowItemCounter />

                  {arrayValues.length > 0 &&
                    columns.map(x => (
                      <RowItem key={`header-${x.key}`}>{x.label}</RowItem>
                    ))}
                </FlexRow>

                {arrayValues.length === 0 && (
                  <center>No Contributors added yet</center>
                )}

                {arrayValues &&
                  arrayValues.map((item, index) => (
                    <Row
                      arrayHelpers={arrayHelpers}
                      columns={columns}
                      disabled={disabled}
                      id={item.id}
                      index={index}
                      item={item}
                      key={item.id || name + index}
                      moveCard={moveCard}
                      name={name}
                    />
                  ))}
              </FlexColumn>
            )
          }}
        />
      </ContentRoot>
    </Wrapper>
  )
}

export default ContributorsContainer
