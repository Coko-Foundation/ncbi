import React, { useState } from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Field } from 'formik'

import { grid, th } from '@pubsweet/ui-toolkit'

import { TextFieldComponent as TextField } from '../FormElements/FormikElements'
import UIButton from '../common/Button'
import UIIcon from '../common/Icon'

// #region styled
const Wrapper = styled.div`
  border: 1px solid
    ${props =>
      props.hovering
        ? props.theme.colorDisabled
        : props.theme.colorTextPlaceholder};
  border-radius: ${th('borderRadius')};
  position: relative;
  transition: border 0.1s ease-in-out;
`

const InnnerWrapper = styled.div`
  display: flex;
  padding: ${grid(2)};
`

const DragWrapper = styled.div`
  align-items: center;
  display: flex;
  padding-top: ${props => (props.singleRow ? '20px' : '0')};
`

const Index = styled.span`
  background-color: ${th('colorDisabled')};
  border-radius: ${th('borderRadius')} 0 ${th('borderRadius')} 0;
  color: ${th('colorTextReverse')};
  padding: 0 ${grid(0.5)};
  position: absolute;
`

const TextFieldWrapper = styled.div`
  display: grid;
  flex-grow: 1;
  gap: ${grid(2)};
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0 ${grid(2)};
`

const ButtonWrapper = styled.div`
  align-items: ${props => (props.singleRow ? 'flex-end' : 'center')};
  display: flex;
`

const Button = styled(UIButton)`
  margin: 0;
`

const Icon = styled(UIIcon)`
  cursor: ${props => (props.disabled ? 'not-allowed' : 'pointer')};
`
// #endregion styled

const ContributorRow = props => {
  const {
    className,
    /* eslint-disable-next-line react/prop-types */
    dragRef,
    disabled,
    fields,
    index,
    onDelete,
  } = props

  const [hovering, setHovering] = useState(false)
  const isSingleRow = fields.length <= 3

  return (
    <Wrapper
      className={className}
      data-test-id={`contributor_row_${index + 1}`}
      hovering={hovering}
    >
      <Index>{index + 1}</Index>

      <InnnerWrapper>
        <DragWrapper
          data-test-id={`drag_${index + 1}`}
          ref={dragRef}
          singleRow={isSingleRow}
        >
          <Icon
            disabled={disabled}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            size={2}
          >
            move
          </Icon>
        </DragWrapper>

        <TextFieldWrapper>
          {fields.map(field => {
            return (
              <Field
                component={TextField}
                disabled={disabled}
                key={field.key}
                label={field.label}
                name={field.name}
                placeholder={field.placeholder}
              />
            )
          })}
        </TextFieldWrapper>

        <ButtonWrapper singleRow={isSingleRow}>
          <Button
            data-test-id={`delete_row_${index + 1}`}
            disabled={disabled}
            icon="trash-2"
            onClick={onDelete}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            status="danger"
          >
            Delete
          </Button>
        </ButtonWrapper>
      </InnnerWrapper>
    </Wrapper>
  )
}

ContributorRow.propTypes = {
  fields: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      placeholder: PropTypes.string.isRequired,
      value: PropTypes.string.isRequired,
    }),
  ).isRequired,
  index: PropTypes.number.isRequired,
  onDelete: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
}

ContributorRow.defaultProps = {
  disabled: false,
}

export default ContributorRow
