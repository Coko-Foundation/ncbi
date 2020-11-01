/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import Select from 'react-select'
import { Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'

const Row = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  border-bottom: 1px solid ${th('colorGrey')};
  margin-bottom: ${th('gridUnit')};
  padding: 0 0 ${th('gridUnit')} ${th('gridUnit')};
  align-items: center;
`

const Column = styled.div`
  display: flex;
  flex-direction: column;
  flex-basis: 100%;
  flex: ${props => props.flex};
`
const Label = styled.div`
  font-weight: 600;
`
const ListLabel = styled.div`
  font-weight: 600;
  padding-bottom: ${th('gridUnit')};
  margin-bottom: ${th('gridUnit')};
  border-bottom: 1px solid ${th('colorText')};
`
const SecondaryText = styled.div`
  color: ${th('colorGrey')};
`

const SelectList = ({
  label,
  secondaryLabel,
  description,
  placeholder,
  options,
  field,
  onChange,
  defaultSelection,
  ...props
}) => {
  const [selectedOpt, setSelectedOpt] = useState(defaultSelection || [])
  return (
    <>
      <Label>{label}</Label>
      <div>{description}</div>
      <Select
        multiple
        onChange={selected => {
          const exists = selectedOpt.filter(
            item => item.value === selected.value,
          )
          if (!exists.length) {
            selectedOpt.push(selected)
            setSelectedOpt([...selectedOpt])
          }
          onChange(selectedOpt)
        }}
        options={options}
        placeholder={placeholder || ''}
        props={props}
        value={null}
      />
      <br />

      {secondaryLabel ? <ListLabel>{secondaryLabel}</ListLabel> : null}
      {selectedOpt.length === 0 && secondaryLabel ? (
        <SecondaryText>Nothing selected</SecondaryText>
      ) : null}
      {selectedOpt.map((x, index) => (
        <Row key={x.value}>
          <Column flex={1}> {x.label}</Column>
          <Column flex={0}>
            <Icon
              color={th('colorError')}
              onClick={() => {
                selectedOpt.splice(index, 1)
                setSelectedOpt([...selectedOpt])
                onChange(selectedOpt)
              }}
            >
              x
            </Icon>
          </Column>
        </Row>
      ))}
    </>
  )
}
export default SelectList
