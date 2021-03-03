/* eslint-disable react/prop-types */
/* eslint-disable import/prefer-default-export */
/* eslint-disable no-unused-expressions */
import React from 'react'
import { FieldArray } from 'formik'
import styled from 'styled-components'
import { cloneDeep } from 'lodash'
import Row from './Row'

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
  padding-top: 0.5em;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 1%;
  word-break: break-word;
`

const RowItem = styled.div`
  display: flex;
  /* flex-basis: 0; */
  flex-flow: row nowrap;
  /* flex-grow: 1; */
  font-weight: bold;
  min-width: 220px;
  overflow: hidden;
  padding: 0.5em;
  text-overflow: ellipsis;
  white-space: nowrap;
  word-break: break-word;
`

// #endregion

const ContributorsContainer = ({ contributors, name, columns }) => {
  const arrayValues = cloneDeep(contributors || [])

  return (
    <div style={style}>
      <ContentRoot>
        <FieldArray
          key="contributors-header"
          name={name}
          render={arrayHelpers => {
            const moveCard = (dragIndex, hoverIndex) => {
              arrayHelpers.swap(dragIndex, hoverIndex)
            }

            return (
              <>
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

export default ContributorsContainer
