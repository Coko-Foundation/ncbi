/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'

import { Action, ActionGroup } from '@pubsweet/ui'

import Section from '../ui/components/Section'
import SectionItem from '../ui/components/SectionItem'

const ListItem = styled.li`
  background: gainsboro;
  border-radius: 5px;
  font-family: ${props => props.theme.fontInterface};
  list-style: none;
  margin-bottom: ${props => props.theme.gridUnit};
  padding: ${props => props.theme.gridUnit};
`

const StyledRightTestComponent = styled.div`
  display: flex;
  height: 100%;
  justify-content: flex-end;
`

const CustomComponentItem = ({ name }) => <ListItem>{` ${name}`}</ListItem>

const actionitems = [
  { id: 1, text: 'Edit' },
  { id: 2, text: 'Delete' },
]

const actionComponent = (
  <ActionGroup>
    {actionitems.map(item => (
      <Action
        data-testid="sectionItemAction"
        to={item.to}
        {...item.props}
        key={item.id || item.to}
      >
        {item.text}
      </Action>
    ))}
  </ActionGroup>
)

const SectionItemComponent = ({ name }) => (
  <SectionItem
    rightComponent={actionComponent}
    title={name}
  >{` ${name}`}</SectionItem>
)

const items = [
  { id: 1, name: 'First item' },
  { id: 2, name: 'Second item' },
  { id: 3, name: 'Third item' },
]

const rightComponentTest = (
  <StyledRightTestComponent>
    <Action>I do something!</Action>
  </StyledRightTestComponent>
)

export const base = () => (
  <Section
    listItemComponent={CustomComponentItem}
    listItems={items}
    title="My articles"
  />
)

export const empty = () => (
  <Section
    listItemComponent={CustomComponentItem}
    title="Custom header title"
  />
)

export const emptyWithCustomMessage = () => (
  <Section
    emptyListMessage="I can say whatever I want"
    listItemComponent={CustomComponentItem}
    title="My articles"
  />
)

export const withRightComponent = () => (
  <Section
    listItemComponent={CustomComponentItem}
    listItems={items}
    rightComponent={rightComponentTest}
    title="My articles"
  />
)

export const withSectionItem = () => (
  <Section
    listItemComponent={SectionItemComponent}
    listItems={items}
    rightComponent={rightComponentTest}
    title="My articles"
  />
)

export default {
  component: Section,
  title: 'Section',
}
