import React from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import { IconButton, Accordion, ButtonGroup } from '../../ui/components'

const Content = styled.div`
  align-items: center;
  background: ${th('colorBackgroundHue')};
  display: flex;
  height: 144px;
  justify-content: center;
`

export const Base = args => (
  <Accordion {...args}>
    <Content>Accordion content here ...</Content>
  </Accordion>
)

Base.args = {
  label: 'Suplementary default',
  icon: 'chevron-down',
  startExpanded: true,
}

const RightComponent = (
  <ButtonGroup>
    <IconButton
      icon="plus"
      key="1"
      onClick={e => {
        e.stopPropagation()
      }}
      primary
    >
      Upload Files
    </IconButton>

    <IconButton
      icon="plus"
      key="2"
      onClick={e => {
        e.stopPropagation()
      }}
      outlined
    >
      Another button
    </IconButton>

    <IconButton
      danger
      icon="trash"
      key="3"
      onClick={e => {
        e.stopPropagation()
      }}
    />
  </ButtonGroup>
)

export const AccordionWithButtons = () => {
  return (
    <Accordion
      headerRightComponent={RightComponent}
      label="Supplementary with component"
      startExpanded
    >
      <Content>Accordion content here ...</Content>
    </Accordion>
  )
}

export default {
  component: Accordion,
  title: 'Common/Accordion',
}
