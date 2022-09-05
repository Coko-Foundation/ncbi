import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { ErrorMessage, Field } from 'formik'

import {
  TextFieldComponent as TextField,
  Error,
} from '../FormElements/FormikElements'
import ConstantsContext from '../../../app/constantsContext'
import Accordion from '../common/Accordion'
import Button from '../common/Button'

import ContributorsContainer from './ContributorsContainer'

const Wrapper = styled.div``

const Inline = styled.div`
  display: flex;
`

const ContributorsComponent = props => {
  const {
    className,
    disabled,
    name,
    onChange,
    value,
    variant,
    affiliations,
    setAffiliations,
    hasGroups,
  } = props

  const { s } = useContext(ConstantsContext)

  const columnTypes = {
    affiliation: {
      label: 'Affiliation',
      key: 'affiliation',
      placeholder: 'Affiliation',
      component: 'select',
      multiple: true,
      isSearchable: true,
      options: affiliations,
      testId: 'affiliation-select',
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
    role,
    email,
    affiliation,
  ]

  const variants = {
    collaborativeAuthors: {
      label: 'Collaborative authors',
      labelSingular: 'collaborative author',
      columns: [authorName],
    },
    seriesEditors: {
      label: 'Series editors',

      columns: [surname, givenName, role, degrees],
    },
    authors: {
      label: 'Authors',
      labelSingular: 'author',
      columns: authorEditorColumns,
      hasGroups,
      groups: [''],
    },
    editors: {
      label: 'Editors',
      labelSingular: 'editor',
      columns: authorEditorColumns,
      hasGroups,
      groups: [''],
    },
    componentEditors: {
      label: 'Editors',
      labelSingular: 'editor',
      columns: [surname, givenName, suffix],
    },
  }

  const makeEmptyRow = thisVariant => {
    const emptyRow = {}

    variants[thisVariant].columns.forEach(column => {
      if (column.component === 'select') {
        emptyRow[column.key] = []
      } else {
        emptyRow[column.key] = ''
      }
    })

    return emptyRow
  }

  const handleClickAdd = e => group => {
    e.stopPropagation()
    // console.log(group)

    if (group) {
      value.forEach(
        x => x.group === group && x.items.push(makeEmptyRow(variant)),
      )
    }

    const newValue = [...value, makeEmptyRow(variant)]
    onChange(newValue)
  }

  const handleClickAddGroup = e => {
    e.stopPropagation()
    const newValue = [...value, { group: '', items: [makeEmptyRow(variant)] }]
    onChange(newValue)
  }

  const addOption = option => {
    const submitOption =
      typeof option === 'string'
        ? { value: option, label: option }
        : { value: option.value, label: option.label }

    setAffiliations([...affiliations, submitOption])
  }

  return (
    <Wrapper className={className}>
      <Accordion
        headerRightComponent={
          variants[variant].hasGroups && (
            <Button
              disabled={disabled}
              icon="plus"
              onClick={handleClickAddGroup}
              status="primary"
              testId={`add-group-${name}`}
            >
              {s('form.add')} contributor group
            </Button>
          )
        }
        label={variants[variant].label}
        startExpanded
      >
        {/* {console.log(value)} */}
        {variants[variant].hasGroups ? (
          value.map(item => {
            return (
              <>
                <Inline>
                  Contributor group{' '}
                  <Button
                    disabled={disabled}
                    icon="plus"
                    onClick={() => handleClickAdd(item.group)}
                    status="primary"
                    testId={`add-${name}`}
                  >
                    {`${s('form.add')} ${variants[variant].labelSingular}`} to
                    contributor group
                  </Button>
                </Inline>
                <Field
                  component={TextField}
                  // key={gr}
                  label="Contributor group role"
                  name={name}
                  value={item.group}
                />{' '}
                <ContributorsContainer
                  addOption={addOption}
                  columns={variants[variant].columns}
                  contributors={item.items}
                  disabled={disabled}
                  name={name}
                />
              </>
            )
          })
        ) : (
          <ContributorsContainer
            addOption={addOption}
            columns={variants[variant].columns}
            contributors={value}
            disabled={disabled}
            name={name}
          />
        )}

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

const affiliationShape = {
  label: PropTypes.string,
  value: PropTypes.string,
}

ContributorsComponent.propTypes = {
  affiliations: PropTypes.arrayOf(PropTypes.shape(affiliationShape)),
  setAffiliations: PropTypes.func,
  disabled: PropTypes.bool,
  hasGroups: PropTypes.bool,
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
  affiliations: [],
  setAffiliations: () => {},
  disabled: false,
  hasGroups: true,
  onChange: () => {},
  value: [],
}

export default ContributorsComponent
