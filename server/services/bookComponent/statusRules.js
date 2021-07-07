const BOOK_COMPONENT_STATUS = {
  error: [{ by: ['isSysAdmin', 'userIsAuthor'], status: 'preview' }],
  preview: [
    { by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'], status: 'in-review' },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'pre-published' },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'published' },
  ],
  'in-review': [
    {
      by: ['isSysAdmin', 'userIsPreviewer'],
      customRule: ['allReviewsApproved'],
      status: 'approve',
    },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'pre-published' },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'published' },
  ],
  approve: [
    { by: ['isSysAdmin', 'userIsEditor'], status: 'pre-published' },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'published' },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'in-review' },
  ],
  'pre-published': [
    { by: ['isSysAdmin', 'userIsEditor'], status: 'published' },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'in-review' },
  ],
  published: [],
}

module.exports = {
  BOOK_COMPONENT_STATUS,
}
