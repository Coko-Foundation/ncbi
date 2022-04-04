import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { ErrorMessage } from 'formik'

import ConstantsContext from '../../../app/constantsContext'
import Accordion from '../common/Accordion'
import Button from '../common/Button'
import { Error } from '../FormElements/FormikElements'
import ContributorsContainer from './ContributorsContainer'

const Wrapper = styled.div``

const columnTypes = {
  affiliation: {
    label: 'Affliation',
    key: 'affiliation',
    placeholder: 'Affliliation',
  },
  degrees: {
    label: 'Degrees',
    key: 'degrees',
    placeholder: 'Degrees',
  },
  email: {
    label: 'Email',
    key: 'email',
    placeholder: 'Email',
  },
  givenName: {
    label: 'Given name',
    key: 'givenName',
    placeholder: 'Given name',
  },
  role: {
    label: 'Role',
    key: 'role',
    placeholder: 'Role',
  },
  suffix: {
    label: 'Suffix',
    key: 'suffix',
    placeholder: 'Suffix',
  },
  surname: {
    label: 'Surname',
    key: 'surname',
    placeholder: 'Surname',
  },
  authorName: {
    label: 'Author name',
    key: 'givenName',
    placeholder: 'Author name',
  },
}

const {
  affiliation,
  degrees,
  email,
  givenName,
  role,
  suffix,
  surname,
  authorName,
} = columnTypes

const authorEditorColumns = [
  surname,
  givenName,
  suffix,
  degrees,
  affiliation,
  role,
  email,
]

const variants = {
  collaborativeAuthors: {
    label: 'Collaborative authors',
    columns: [authorName],
  },
  seriesEditors: {
    label: 'Series editors',
    columns: [surname, givenName, role, degrees],
  },
  authors: {
    label: 'Authors',
    columns: authorEditorColumns,
  },
  editors: {
    label: 'Editors',
    columns: authorEditorColumns,
  },
  componentEditors: {
    label: 'Editors',
    columns: [surname, givenName, suffix],
  },
}

const makeEmptyRow = variant => {
  const emptyRow = {}

  variants[variant].columns.forEach(column => {
    emptyRow[column.key] = ''
  })

  return emptyRow
}

const ContributorsComponent = props => {
  const { className, disabled, name, onChange, value, variant } = props
  const { s } = useContext(ConstantsContext)

  const handleClickAdd = e => {
    e.stopPropagation()
    const newValue = [...value, makeEmptyRow(variant)]
    onChange(newValue)
  }

  return (
    <Wrapper className={className}>
      <Accordion
        headerRightComponent={
          <Button
            disabled={disabled}
            icon="plus"
            onClick={handleClickAdd}
            status="primary"
            testId={`add-${name}`}
          >
            {s('form.add')}
          </Button>
        }
        label={variants[variant].label}
        startExpanded
      >
        <ContributorsContainer
          columns={variants[variant].columns}
          contributors={value}
          disabled={disabled}
          name={name}
        />

        <ErrorMessage component={Error} name={name} />
      </Accordion>
    </Wrapper>
  )
}

const contributorShape = {
  label: PropTypes.string,
  placeholder: PropTypes.string,
  key: PropTypes.string,
  name: PropTypes.string,
  value: PropTypes.string,
}

ContributorsComponent.propTypes = {
  disabled: PropTypes.bool,
  name: PropTypes.string.isRequired,
  onChange: PropTypes.func,
  value: PropTypes.arrayOf(PropTypes.shape(contributorShape)),
  variant: PropTypes.oneOf([
    'seriesEditors',
    'collaborativeAuthors',
    'editors',
    'authors',
  ]).isRequired,
}

ContributorsComponent.defaultProps = {
  disabled: false,
  onChange: () => {},
  value: [],
}

export default ContributorsComponent
