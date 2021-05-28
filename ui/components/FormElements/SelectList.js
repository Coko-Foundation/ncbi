/* eslint-disable react/prop-types */
import React, { useEffect, useState } from 'react'
import Select from 'react-select'
import { Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { cloneDeep } from 'lodash'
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

const Space = styled.div`
  margin-top: 16px;
  width: 100%;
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

  useEffect(() => {
    setSelectedOpt(defaultSelection || [])
  }, [defaultSelection])

  return (
    <>
      <Label>{label}</Label>
      <div>{description}</div>
      <Selection>
        <Select
          closeMenuOnSelect={false}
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
          options={options.filter(
            x => selectedOpt.findIndex(y => y.value === x.value) === -1,
          )}
          placeholder={placeholder || ''}
          props={props}
          value={[]}
        />
        <Space />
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
                const selectedOptCopy = cloneDeep(selectedOpt)
                selectedOptCopy.splice(index, 1)
                setSelectedOpt([...selectedOptCopy])
                onChange(selectedOptCopy)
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
