import React from 'react'
import styled from 'styled-components'
import { Icon as uiIcon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

const Icon = styled(uiIcon)`
  height: calc(${th('gridUnit')} * 4);
  width: calc(${th('gridUnit')} * 4);
  padding-top: ${th('gridUnit')};
  display: flex;
  align-content: center;
  justify-content: center;
  background: ${th('colorPrimaryDarker')};
  color: ${th('colorWhite')};
  cursor: pointer;
  border-radius: ${th('borderRadius')};
  &&:hover {
    background: ${th('colorPrimary')};
  }
  &&:focus {
    background: ${th('colorPrimary')};
  }
`

const FilterButton = ({ ...props }) => (
  <Icon color="white" size="2">
    filter
  </Icon>
)

export default FilterButton
