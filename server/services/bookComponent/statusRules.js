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

const FILE_VERSION_STATUS = {
  error: [
    {
      status: 'preview',
      by: ['userIsAuthor'],
      customRule: ['bookComponentNotInReview'],
    },
    {
      status: 'in-preview',
      by: ['userIsAuthor'],
      customRule: ['bookComponentInReview'],
    },
  ],
  preview: [
    { status: 'in-review', by: ['userIsAuthor', 'userIsEditor'] },
    { status: 'pre-published', by: ['userIsEditor'] },
    { status: 'published', by: ['userIsEditor'] },
  ],
  'in-review': [
    {
      by: ['userIsPreviewer'],
      customRule: ['allReviewsApproved'],
      status: 'approve',
    },
    { status: 'pre-published', by: ['userIsEditor'] },
    { status: 'published', by: ['userIsEditor'] },
  ],
  approve: [
    { status: 'pre-published', by: ['userIsEditor'] },
    { status: 'published', by: ['userIsEditor'] },
  ],
  'pre-published': [
    { status: 'published', by: ['userIsEditor'] },
    { by: ['userIsEditor'], status: 'in-review' },
  ],
  published: [],
}

module.exports = {
  BOOK_COMPONENT_STATUS,
  FILE_VERSION_STATUS,
}
