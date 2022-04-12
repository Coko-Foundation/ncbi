import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Accordion as AccordionUI, Icon } from '@pubsweet/ui'
import { th, grid } from '@pubsweet/ui-toolkit'
import { snakeCase } from 'lodash'

const Header = styled.div`
  align-items: center;
  color: ${th('colorPrimary')};
  cursor: pointer;
  display: flex;
  font-family: ${th('fontInterace')};
  font-size: ${th('fontSizeBase')};
  padding: ${th('gridUnit')} 0;
`

const HeaderIcon = styled(Icon)`
  transform: ${props =>
    props.isExpanded ? 'rotateZ(0deg)' : 'rotateZ(-90deg)'};
  transition: 0.2s ease transform;
`

const Label = styled.span`
  margin-right: ${grid(1)};
  text-transform: capitalize;
`

/* eslint-disable react/prop-types */
const AccordionHeader = ({
  label,
  headerRightComponent,
  expanded,
  icon,
  toggle,
}) => (
  <Header data-test-id={`accordion_${snakeCase(label)}`} onClick={toggle}>
    <HeaderIcon color="#205493" isExpanded={expanded}>
      {icon}
    </HeaderIcon>

    <Label data-test-id={`label_${snakeCase(label)}`}>{label}</Label>

    {headerRightComponent}
  </Header>
)
/* eslint-enable react/prop-types */

const Accordion = ({
  'data-test-id': dataTestId,

  label,
  headerRightComponent,
  startExpanded,
  children,
  icon,
}) => {
  return (
    <AccordionUI
      data-test-id={dataTestId || snakeCase(label)}
      header={AccordionHeader}
      headerRightComponent={headerRightComponent}
      icon={icon}
      label={label}
      startExpanded={startExpanded}
    >
      {children}
    </AccordionUI>
  )
}

Accordion.propTypes = {
  /** Component to the right of label */
  headerRightComponent: PropTypes.node,
  /** Icon name (An icon name, from the Feather icon set.) */
  icon: PropTypes.string,
  /** Accordion title */
  label: PropTypes.string.isRequired,
  /** Expands accordion content */
  startExpanded: PropTypes.bool,
}

Accordion.defaultProps = {
  headerRightComponent: null,
  icon: 'chevron-down',
  startExpanded: false,
}

export default Accordion
