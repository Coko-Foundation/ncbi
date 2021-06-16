/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/prop-types */
import React, { useState } from 'react'
import Select from 'react-select'

import styled from 'styled-components'
import { Icon as UIIcon } from '@pubsweet/ui'

// import { override, th } from '@pubsweet/ui-toolkit'
// import { Button as UIButton } from '.'
const Icon = styled(UIIcon)`
  max-height: 10px;
`

const Container = styled.div`
  align-content: center;
  align-items: center;
  color: #fff;
  display: flex;
  justify-content: center;
  padding: 8px;
  width: max-content;
`

const Tag = styled.div`
  align-content: center;
  background-color: ${props => props.color || 'grey'};
  border-radius: 10px;
  color: #fff;
  display: flex;
  height: max-content;
  justify-content: center;
  padding-left: 4px;
  padding-right: 4px;
  width: max-content;
`

const customStyles = {
  control: (provided, state) => ({
    ...provided,
    border: '0px',
    boxShadow: 'none',
    backgroundColor: 'transparent',
    width: '200px',
  }),
  placeholder: (provided, state) => ({
    ...provided,
    textDecorationLine: 'underline',
    backgroundColor: 'transparent',
    color: '#205493',
  }),
  dropdownIndicator: (provided, state) => ({
    ...provided,
    border: 'none',
    display: 'none',
  }),
  indicatorSeparator: (provided, state) => ({
    ...provided,
    display: 'none',
  }),
  menu: (provided, state) => ({
    ...provided,
    border: '1px solid #aeb0b5',
    borderRadius: '2px',
    boxShadow: '0px 0px 4px rgba(0, 0, 0, 0.25)',
    boxSizing: 'border-box',
    marginTop: '6px',
    zIndex: '999999',
  }),
  menuPortal: (provided, state) => ({
    ...provided,
    zIndex: '999999',
  }),
  menuList: (provided, state) => ({
    ...provided,
    padding: 0,
    zIndex: '999999',
  }),
  option: (styles, { data, isDisabled, isFocused, isSelected }) => ({
    ...styles,
    backgroundColor: isFocused || isSelected ? '#d2dde9' : 'transparent',
    borderBottom: '1px solid #aeb0b5',
    color: '#212121',
    paddingLeft: '24px',
    textAlign: 'start',
  }),
}

const Tags = ({
  tagTitle = '+Add Tag',
  options,
  defaultSelection,
  onChange,
}) => {
  const [selectedOpt, setSelectedOpt] = useState(defaultSelection || [])
  return (
    <Container>
      {selectedOpt.map(selected => {
        const { value, label, color } = selected
        return (
          <Tag color={color} key={label}>
            {label}

            <Icon
              color="white"
              onClick={() => {
                const exists = selectedOpt.findIndex(
                  item => item.value === value,
                )

                if (exists > -1) {
                  selectedOpt.splice(exists, 1)
                  setSelectedOpt([...selectedOpt])
                }

                onChange && onChange(null)
              }}
              size={2}
            >
              x
            </Icon>
          </Tag>
        )
      })}

      <Select
        isSearchable={false}
        menuPortalTarget={document.body}
        onChange={selected => {
          const exists = selectedOpt.filter(
            item => item.value === selected.value,
          )

          if (!exists.length) {
            selectedOpt.push(selected)
            setSelectedOpt([...selectedOpt])
          }

          onChange && onChange(selectedOpt)
        }}
        options={options.filter(
          x => selectedOpt.findIndex(y => y.value === x.value) === -1,
        )}
        placeholder={tagTitle}
        styles={customStyles}
        value={[]}
      />
    </Container>
  )
}

export default Tags
