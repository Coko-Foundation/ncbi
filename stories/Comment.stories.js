import React from 'react'
import { Comment } from '../ui/components'

export const Base = args => (
  <Comment
    date={args.date}
    name={args.name}
    role={args.role}
    username={args.username}
  >
    {args.content}
  </Comment>
)

Base.args = {
  name: 'Donald Merizaj',
  username: 'dmerizaj',
  role: 'Sys Admin',
  date: '1 week ago',
  content: 'This is a test comment',
}

export default { component: Comment, title: 'Comment' }
