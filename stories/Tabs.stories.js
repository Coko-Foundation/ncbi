import React from 'react'

import { Tabs, Button } from '../ui/components'

export const TabsDefault = () => {
  const sections = [
    {
      key: '1',
      label: 'Settings',
      content: <div>Settings content</div>,
    },
    {
      key: '2',
      label: 'Metadata',
      content: (
        <div>
          <div>Metadata content</div>
        </div>
      ),
    },
  ]

  return <Tabs activeKey="1" tabItems={sections} />
}

export const TabsDynamic = () => {
  const sections = [
    {
      key: '1',
      label: (
        <>
          Editors
          <Button icon="plus" status="primary">
            Upload Files
          </Button>
        </>
      ),
      content: (
        <div>
          <div>Editors Content</div>
        </div>
      ),
    },
    {
      key: '2',
      label: (
        <>
          Test tab
          <Button icon="plus" status="primary">
            Test
          </Button>
        </>
      ),
      content: (
        <div>
          <div>Test content</div>
        </div>
      ),
    },
  ]

  return <Tabs activeKey="1" dynamic tabItems={sections} />
}

export default { component: Tabs, title: 'Tabs' }
