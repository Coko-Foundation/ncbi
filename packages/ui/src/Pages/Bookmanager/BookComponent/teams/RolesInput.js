/* eslint-disable jsx-a11y/label-has-for */
/* eslint-disable arrow-body-style */
/* eslint-disable react/prop-types */
import React from 'react'
import Select from 'react-select'
import styled from 'styled-components'

const Root = styled.div``

const StyledSelect = styled(Select)`
  width: 500px;
  margin-right: 10px;
`

const RolesInput = ({
  isMulti = false,
  placeholder = 'Roles',
  onChange,
  options,
  isTopInput = false,
  ...props
}) => {
  // // eslint-disable-next-line no-param-reassign
  // if (!options) options = [{}]

  // const orderOptions =
  //   options.length > 0 &&
  //   options.filter(v => v.isFixed).concat(options.filter(v => !v.isFixed))

  // const styles =
  //   options.length && !isTopInput
  //     ? {
  //         multiValue: (base, state) => {
  //           const { isFixed } =
  //             state.options &&
  //             state.options.find(item => item.value === state.data.value)

  //           return isFixed ? { ...base, backgroundColor: 'gray' } : base
  //         },
  //         multiValueLabel: (base, state) => {
  //           const { isFixed } = state.options.find(
  //             item => item.value === state.data.value,
  //           )

  //           return isFixed
  //             ? { ...base, fontWeight: 'bold', color: 'white', paddingRight: 6 }
  //             : base
  //         },
  //         multiValueRemove: (base, state) => {
  //           const { isFixed } = state.options.find(
  //             item => item.value === state.data.value,
  //           )

  //           return isFixed ? { ...base, display: 'none' } : base
  //         },
  //       }
  //     : {}

  return (
    <Root>
      <label />
      <StyledSelect
        {...props}
        className="basic-single"
        classNamePrefix="select"
        defaultOptions
        isClearable={false}
        isMulti={isMulti}
        menuPortalTarget={document.body}
        name="search"
        onChange={onChange}
        options={options}
        placeholder={placeholder}
        // styles={!isTopInput ? styles : {}}
      />
    </Root>
  )
}

export default RolesInput
