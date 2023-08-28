import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import Select from 'react-select'
// import { grid } from '@pubsweet/ui-toolkit'
import ConstantsContext from '../../../app/constantsContext'

const FiltersRow = styled.div`
  display: flex;
  justify-content: flex-start;
`

const SelectWapper = styled(Select)`
  background-color: '#b4ceed';
  color: blue;
  margin-left: 6px;
  width: 150px;

  .select__valueContainer {
    background-color: ${({ isSelected }) =>
      isSelected ? '#b4ceed' : 'inherit'};
  }
`

const customStyles = {
  dropdownIndicator: (provided, state) => ({
    ...provided,
    border: 'none',
  }),
  indicatorSeparator: () => ({ display: 'none' }),
  control: (provided, state) => ({
    ...provided,
    backgroundColor: state.isSelected ? '#b4ceed' : provided.backgroundColor,
  }),
}

const FilterSelect = ({ options, onSelect }) => {
  const { s } = useContext(ConstantsContext)

  const handleChange = (name, selectedOption) => {
    onSelect(name, selectedOption)
  }

  const filters = [
    {
      name: 'division',
      'data-test-id': 'division-select',
      isClearable: true,
      options: [
        { value: 'front-matter', label: 'Front' },
        { value: 'body', label: 'Body' },
        { value: 'back-matter', label: 'Back' },
      ],
      placeholder: 'Division',
    },
    {
      name: 'status',
      'data-test-id': 'status-select',
      isClearable: true,
      isMulti: true,
      options: [
        { value: 'new-book', label: s('status.newBook') },
        {
          value: 'converting',
          label: s('status.converting'),
        },
        {
          value: 'in-production',
          label: s('status.inProduction'),
        },
        { value: 'tagging', label: s('status.tagging') },
        { value: 'preview', label: s('status.preview') },
        { value: 'in-review', label: s('status.inReview') },
        { value: 'published', label: s('status.published') },
        {
          value: 'conversion-errors',
          label: s('status.conversionErrors'),
        },
        {
          value: 'loading-errors',
          label: s('status.loadingErrors'),
        },
        {
          value: 'submission-errors',
          label: s('status.submissionErrors'),
        },
        {
          value: 'failed',
          label: s('status.failed'),
        },
      ],
      placeholder: 'Status',
    },
  ]

  return (
    // <Select
    //   isClearable
    //   onChange={handleChange}
    //   options={options}
    //   placeholder="Select an option"
    //   value={null}
    // />
    <FiltersRow>
      {filters.map(({ name, ...filterProps }) => (
        <SelectWapper
          key={name}
          {...filterProps}
          onChange={value => handleChange(name, value)}
          styles={customStyles}
          value={null}
        />
      ))}
    </FiltersRow>
  )
}

FilterSelect.propTypes = {
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onSelect: PropTypes.func.isRequired,
}

export default FilterSelect
