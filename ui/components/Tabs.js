import React, { useState } from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th } from '@pubsweet/ui-toolkit'
import { Tab } from '../components'

// #region styled-components
const TabsContainer = styled.div`
  background: ${props => (props.dynamic ? th('colorWhite') : '#e7e7e7')};
  border-bottom: ${props => (props.dynamic ? '1px solid #CBCBCB' : 'none')};
  display: flex;
  flex-direction: row;
  align-content: start;
  align-items: start;
  justify-content: start;
  padding: ${th('gridUnit')} calc(${th('gridUnit')} * 2) 0
    calc(${th('gridUnit')} * 2);
  min-height: calc(${th('gridUnit')} * 5);
  font-size: 12pt;
  font-family: 'Open Sans Pro';
`

const TabContent = styled.div`
  display: flex;
  align-items: left;
  padding-top: ${th('gridUnit')};
`
// #endregion

const Tabs = ({ activeKey, tabItems, dynamic }) => {
  const [activeTab, setActiveTab] = useState(activeKey)

  const onClickTabItem = key => {
    setActiveTab(key)
  }

  return (
    <>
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
    </>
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
