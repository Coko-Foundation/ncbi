/*
Here list all checks to automatically perform the ServiceStatus
 Object Structure ( key: [rules ([by], [customRule], status:String )])

 1. (key) this key of the object is the current status
 2. rules array of rule
 3. (by) function that checks teams if the user is member
 4. (customRule) custom function  to check against if the status is valid 
 5. (status) the new status of the entity

*/

const bookComponent = {
  'new-upload': [
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'converting',
    },
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'tagging',
    },
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'loading-preview',
    },
  ],
  preview: [
    { by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'], status: 'in-review' },
    { by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'], status: 'published' },
    {
      by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
      status: 'publishing',
    },
    {
      by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
      status: 'loading-preview',
    },
    {
      by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
      status: 'new-upload',
    },
  ],
  'in-review': [
    {
      by: ['isSysAdmin', 'userIsPreviewer'],
      customRule: ['allReviewsApproved'],
      status: 'approve',
    },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'published' },
  ],
  approve: [
    { by: ['isSysAdmin', 'userIsEditor'], status: 'published' },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'in-review' },
  ],
  published: [
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'publishing',
    },
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'new-version',
    },
    {
      by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
      status: 'new-upload',
    },
    {
      by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
      status: 'loading-preview',
    },
  ],
}

const bookComponentFiles = {
  'new-upload': [
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'converting',
    },
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'tagging',
    },
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'loading-preview',
    },
  ],
  approve: [
    { by: ['isSysAdmin', 'userIsEditor'], status: 'published' },
    { by: ['isSysAdmin', 'userIsEditor'], status: 'in-review' },
  ],
  published: [
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'publishing',
    },
    {
      by: ['isSysAdmin', 'userIsEditor', 'userIsAuthor'],
      status: 'new-version',
    },
    {
      by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
      status: 'new-upload',
    },
    {
      by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
      status: 'loading-preview',
    },
  ],
  // 'new-upload': [
  //   {
  //     by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
  //     status: 'converting',
  //   },
  //   {
  //     by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
  //     status: 'loading-preview',
  //   },
  //   {
  //     by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
  //     status: 'submission-errors',
  //   },
  // ],
  // 'loading-preview': [
  //   {
  //     by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
  //     status: 'converting',
  //   },
  //   {
  //     by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
  //     status: 'loading-preview',
  //   },
  //   {
  //     by: ['isSysAdmin', 'userIsAuthor', 'userIsEditor'],
  //     status: 'submission-errors',
  //   },
  // ],
}

const book = {}

module.exports = {
  bookComponent,
  bookComponentFiles,
  book,
}
