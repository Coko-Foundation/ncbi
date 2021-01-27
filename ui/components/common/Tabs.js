import React, { useState } from 'react'
import styled from 'styled-components'
import PropTypes from 'prop-types'
import { th, grid } from '@pubsweet/ui-toolkit'
import Tab from './Tab'

// #region styled-components
const TabsContainer = styled.div`
  background: ${props =>
    props.dynamic ? th('colorBackground') : th('colorTextPlaceholder')};
  border-bottom: ${props => (props.dynamic ? '1px solid ' : 'none')};
  border-color: ${th('bottomBorderColor')};
  padding: ${grid(1)} ${grid(2)} 0 ${grid(2)};
`

const TabContent = styled.div`
  padding-top: ${grid(1)};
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
          tabItems.map(tabItem => (
            <Tab
              data-test-id={tabItem.dataTestId}
              dynamic={dynamic}
              isActive={activeTab === tabItem.key}
              key={tabItem.key}
              label={tabItem.label ? tabItem.label : tabItem.key}
              onClick={() => onClickTabItem(tabItem.key)}
            />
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
  /** The key of Active Tab */
  activeKey: PropTypes.string,
  /** Boolean, Tab design is different for `dynamic=true` */
  dynamic: PropTypes.bool,
  /** List of Tab elements */
  tabItems: PropTypes.arrayOf(PropTypes.element),
}

Tabs.defaultProps = {
  activeKey: '',
  dynamic: false,
  tabItems: [],
}

export default Tabs
