import React from 'react'
import PropTypes from 'prop-types'
import styled from 'styled-components'
import { Accordion as AccordionUI, Icon } from '@pubsweet/ui'
import { th, grid } from '@pubsweet/ui-toolkit'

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
  text-transform: capitalize;
`

const ButtonsContainer = styled.div`
  display: flex;
  margin-left: ${grid(1)};
`

/* eslint-disable react/prop-types */
const AccordionHeader = ({ label, buttons, expanded, icon, toggle }) => (
  <Header onClick={toggle}>
    <HeaderIcon color="#205493" isExpanded={expanded}>
      {icon}
    </HeaderIcon>

    <Label>{label}</Label>

    {buttons && (
      <ButtonsContainer>
        {buttons.map((button, index) => button)}
      </ButtonsContainer>
    )}
  </Header>
)
/* eslint-enable react/prop-types */

const Accordion = ({ label, buttons, startExpanded, children, icon }) => {
  return (
    <AccordionUI
      buttons={buttons}
      header={AccordionHeader}
      icon={icon}
      label={label}
      startExpanded={startExpanded}
    >
      {children}
    </AccordionUI>
  )
}

Accordion.propTypes = {
  /** Buttons listed to the right of label */
  buttons: PropTypes.arrayOf(PropTypes.node),
  /** Icon name (An icon name, from the Feather icon set.) */
  icon: PropTypes.string,
  /** Accordion title */
  label: PropTypes.string.isRequired,
  /** Expands accordion content */
  startExpanded: PropTypes.bool,
}

Accordion.defaultProps = {
  buttons: null,
  icon: 'chevron-down',
  startExpanded: false,
}

export default Accordion
