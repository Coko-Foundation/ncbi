import React from 'react'
import faker from 'faker'

import SearchResultRow from '../../ui/Pages/Bookmanager/Search/SearchResultRow'

const rowData = {
  id: faker.random.uuid(),
  divisionId: faker.random.uuid(),
  title: faker.lorem.sentence(),
  versionName: faker.random.number(10).toString(),
  metadata: {
    filename: faker.system.fileName(),
    chapter_number: faker.random.arrayElement([faker.random.number(25), '']),
    hideInTOC: faker.random.arrayElement([true, false]),
  },
  updated: faker.date.past(),
  componentType: faker.random.arrayElement(['part', 'component']),
  divisionName: faker.random.arrayElement([
    'frontMatter',
    'body',
    'backMatter',
  ]),
  status: faker.random.arrayElement([
    'publishing',
    'new-upload',
    'tagging',
    'failed',
  ]),
  publishedDate: faker.random.arrayElement([faker.date.past(), '']),
}

export const Base = () => (
  <SearchResultRow row={rowData} selectedRows={[]} setSelectedRows={() => {}} />
)

export default {
  component: SearchResultRow,
  title: 'Search/Search Result Row',
}
