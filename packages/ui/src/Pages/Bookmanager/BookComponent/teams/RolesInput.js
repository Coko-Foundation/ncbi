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
  ...props
}) => {
  if (options.length) {
    const editor = options.findIndex(item => item.label === 'Editor')
    // eslint-disable-next-line no-unused-expressions
    editor > -1 ? (options[editor].isFixed = true) : null
  }

  const styles = {
    multiValue: (base, state) => {
      const thisOpt = state.options.find(x => x.value === state.data.value)
      return thisOpt.isFixed ? { ...base, backgroundColor: 'gray' } : base
    },
    multiValueLabel: (base, state) => {
      const thisOpt = state.options.find(x => x.value === state.data.value)
      return thisOpt.isFixed
        ? { ...base, fontWeight: 'bold', color: 'white', paddingRight: 6 }
        : base
    },
    multiValueRemove: (base, state) => {
      const thisOpt = state.options.find(x => x.value === state.data.value)
      return thisOpt.isFixed ? { ...base, display: 'none' } : base
    },
  }

  return (
    <Root>
      <label />
      <StyledSelect
        {...props}
        cacheOptions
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
        styles={styles}
      />
    </Root>
  )
}

export default RolesInput
