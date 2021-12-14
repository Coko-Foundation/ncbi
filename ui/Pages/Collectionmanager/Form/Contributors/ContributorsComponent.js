import React, { useContext } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { ErrorMessage } from 'formik'

import ConstantsContext from '../../../../../app/constantsContext'
import Accordion from '../../../../components/common/Accordion'
import Button from '../../../../components/common/Button'
import { Error } from '../../../../components/FormElements/FormikElements'
import ContributorsContainer from './ContributorsContainer'

const Wrapper = styled.div``

const ContributorsComponent = props => {
  const { className, columns, disabled, label, name, onClickAdd, value } = props
  const { s } = useContext(ConstantsContext)

  const handleClickAdd = e => {
    e.stopPropagation()
    onClickAdd()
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
          >
            {s('form.add')}
          </Button>
        }
        label={label}
        startExpanded
      >
        <ContributorsContainer
          columns={columns}
          contributors={value}
          disabled={disabled}
          name={name}
        />

        <ErrorMessage component={Error} name={name} />
      </Accordion>
    </Wrapper>
  )
}

ContributorsComponent.propTypes = {
  columns: PropTypes.arrayOf(PropTypes.object).isRequired,
  disabled: PropTypes.bool,
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  onClickAdd: PropTypes.func.isRequired,
  value: PropTypes.arrayOf(PropTypes.object).isRequired,
}

ContributorsComponent.defaultProps = {
  disabled: false,
}

export default ContributorsComponent
