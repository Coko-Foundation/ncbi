import React, { useState } from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'
import Tab from './Tab'

const Wrapper = styled.div``

// #region styled-components
const TabsContainer = styled.div`
  align-content: start;
  align-items: start;
  background: ${props => (props.dynamic ? th('colorWhite') : '#e7e7e7')};
  border-bottom: ${props => (props.dynamic ? '1px solid #CBCBCB' : 'none')};
  display: flex;
  flex-direction: row;
  font-family: ${th('fontInterface')};
  font-size: 12pt;
  justify-content: start;
  min-height: calc(${th('gridUnit')} * 5);
  padding: ${th('gridUnit')} calc(${th('gridUnit')} * 2) 0
    calc(${th('gridUnit')} * 2);
`

const TabContent = styled.div`
  align-items: left;
  display: flex;
  padding-top: ${th('gridUnit')};
`
// #endregion

const Tabs = ({ activeKey, className, tabItems, dynamic }) => {
  const [activeTab, setActiveTab] = useState(activeKey)

  const onClickTabItem = key => {
    setActiveTab(key)
  }

  return (
    <Wrapper className={className}>
      <TabsContainer dynamic={dynamic}>
        {tabItems &&
          tabItems.map((tabItem, index) => (
            <Tab
              dataTestId={tabItem.dataTestId}
              dynamic={dynamic}
              isActive={activeTab === tabItem.key}
              key={tabItem.key}
              label={tabItem.label ? tabItem.label : tabItem.key}
              onClick={() => onClickTabItem(tabItem.key)}
            >
              {tabItem.content}
            </Tab>
          ))}
      </TabsContainer>
      <TabContent>
        {tabItems.map((tabItem, index) => {
          if (tabItem.key === activeTab) return tabItem.content
          return ''
        })}
      </TabContent>
    </Wrapper>
  )
}

Tabs.propTypes = {
  activeKey: PropTypes.string,
  dynamic: PropTypes.bool,
  tabItems: PropTypes.arrayOf(PropTypes.element),
}

Tabs.defaultProps = {
  activeKey: '',
  dynamic: false,
  tabItems: [],
}

export default Tabs
