/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import Select from 'react-select'
import { Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'

const Row = styled.div`
  align-items: center;
  border-bottom: 1px solid ${th('colorBorder')};
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: ${th('gridUnit')};
  padding: 0 0 ${th('gridUnit')} ${th('gridUnit')};
  width: 100%;
`

const Label = styled.div`
  font-weight: 600;
`

const ListLabel = styled.div`
  border-bottom: 1px solid ${th('colorText')};
  font-weight: 600;
  margin-bottom: ${th('gridUnit')};
  padding-bottom: ${th('gridUnit')};
`

const SecondaryText = styled.div`
  color: ${th('colorBorder')};
`

const Selection = styled.div`
  display: flex;
  flex-direction: column;
  max-width: 500px;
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
      <Selection>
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
            {x.label}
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
          </Row>
        ))}
      </Selection>
    </>
  )
}

export default SelectList
