const BOOK_COMPONENT_STATUS = {
  error: [{ by: ['userIsAuthor'], status: 'preview' }],
  preview: [
    { by: ['userIsAuthor', 'userIsEditor'], status: 'in-review' },
    { by: ['userIsEditor'], status: 'pre-published' },
    { by: ['userIsEditor'], status: 'published' },
  ],
  'in-review': [
    {
      by: ['userIsPreviewer'],
      customRule: ['allReviewsApproved'],
      status: 'approve',
    },
    { by: ['userIsEditor'], status: 'pre-published' },
    { by: ['userIsEditor'], status: 'published' },
  ],
  approve: [
    { by: ['userIsEditor'], status: 'pre-published' },
    { by: ['userIsEditor'], status: 'published' },
    { by: ['userIsEditor'], status: 'in-review' },
  ],
  'pre-published': [
    { by: ['userIsEditor'], status: 'published' },
    { by: ['userIsEditor'], status: 'in-review' },
  ],
  published: [],
}

module.exports = {
  BOOK_COMPONENT_STATUS,
}
