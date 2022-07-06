import React from 'react'
import { Comment } from '../ui/components'

export const Base = args => <Comment {...args}>This is a test comment</Comment>

Base.args = {
  name: 'Donald Merizaj',
  username: 'dmerizaj',
  role: 'Sys Admin',
  date: '1 week ago',
  getDownloadLink: ' ',
}

export default { component: Comment, title: 'Common/Comment' }
