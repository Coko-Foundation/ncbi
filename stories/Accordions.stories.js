import React from 'react'
import { Accordion, Button } from '../ui/components'

export const AccordionDefault = () => (
  <Accordion label="Suplementary default" startExpanded />
)

export const AccordionDynamic = () => {
  const buttons = [
    <Button icon="plus" primary>
      Upload Files
    </Button>,
  ]

  return (
    <Accordion
      buttons={buttons}
      headerItems={buttons}
      label="Supplementary with componennt "
      startExpanded
    >
      Accordion content inside here ...
    </Accordion>
  )
}
export default {
  component: Accordion,
  title: 'Accordion',
}
