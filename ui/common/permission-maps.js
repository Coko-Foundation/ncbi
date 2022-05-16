export const ROLES = {
  sysAdmin: 'sysAdmin',
  PDF2XMLVendor: 'PDF2XMLVendor',

  // organization roles
  orgAdminForOrganisation: 'orgAdminForOrganisation',
  authorForOrganisation: 'authorForOrganisation',
  previewerForOrganisation: 'previewerForOrganisation',
  editorForOrganisation: 'editorForOrganisation',
  awardeeForOrganisation: 'awardeeForOrganisation',
  userForOrganisation: 'userForOrganisation',

  // book roles
  authorForBook: 'authorForBook',
  editorForBook: 'editorForBook',
  previewerForBook: 'previewerForBook',

  // book component roles
  authorForBookComponent: 'authorForBookComponent',
  editorForBookComponent: 'editorForBookComponent',
  previewerForBookComponent: 'previewerForBookComponent',
}

export const SCOPES = {
  // Dashboard
  canViewDashboard: 'view-dashboard',
  canViewOrganizationTab: 'view-organization-tab',
  canViewOrganizationsTab: 'view-organizations-tab',
  canCreateOrganization: 'create-organization',
  canCreateCollection: 'create-collection',
  canViewUserTab: 'view-user-tab',
  canAcceptRejectUser: 'accept-reject-user',
  canGiveRoleSysAdmin: 'edit-role-sysadmin',
  canGiveRolePDF2XML: 'edit-role-PDF2XML',
  canGiveRoleOrgAdmin: 'edit-role-orgAdmin',
  canGiveRoleEditor: 'edit-role-editor',
  canGiveRoleAuthor: 'edit-role-author',
  canGiveRolePreviewer: 'edit-role-previewer',
  canInviteOrgAdmin: 'invite-orgAdmin',
  canApproveUser: 'approve-user',

  canCreateBook: 'create-book',
  canPublishBook: 'publish-book',
  canDownloadBook: 'download-bok',
  canArchiveBook: 'archive-book',
  canDeleteBook: 'delete-book',

  canArchiveCollection: 'archive-collection',
  canDeleteCollection: 'delete-collection',

  // Collection Manager
  canViewCollectionTeam: 'view-collection-team', // (not developed yet)
  canViewCollectionSetting: 'view-collection-setting',
  canViewCollectionMetaData: 'view-collection-metadata',
  canSubmitWholeBooks: 'submit-whole-books',
  canReloadPreviewWholeBooks: 'reload-preview-whole-books',
  canPublishWholeBooks: 'publish-whole-books',
  canDownloadFromCollection: 'download-from-collection', // (not developed yet)
  canArchiveFromCollection: 'archive-from-collection', // (not developed yet)
  canDeleteFromCollection: 'delete-from-collection', // (not developed yet)
  canMoveBooksToGroups: 'move-books-to-groups',
  canManualOrderCollection: 'collection-manual-order',
  canViewCollectionToc: 'view-collection-toc',
  canPublishCollectionToc: 'publish-collection-toc',

  // Book Manager
  canViewBook: 'view-book',
  canEditBook: 'edit-book',
  canEditBookMetadata: 'edit-book-metadata',
  canEditBookSettings: 'edit-book-settings',
  canEditBookTeam: 'edit-book-team',
  canEditCollection: 'edit-collection',
  canBulkUploadChapters: 'upload-bulk-chapters',
  canViewBookTeamModal: 'view-book-team',
  canViewBookSettingModal: 'view-book-settings',
  canViewBookMetaDataModal: 'view-book-metadata',
  canViewBookToc: 'view-book-toc',
  canSubmitBook: 'submit-book',
  canReloadPreviewBook: 'book-reload-preview',
  canPublishTocBook: 'publish-book-toc',
  canMoveBookTo: 'move-book-to',
  // canAddPartBook: 'add-part', its same as can edit book
  canManualOrderBook: 'order-by-drag-drop',

  // Book Component
  canViewBookComponent: 'view-book-component',
  canEditBookComponent: 'edit-book-component',

  canViewNewVersion: 'view-new-version',

  canViewBookComponentRequestReview: 'view-book-component-request-review',
  canViewBookComponentRevise: 'view-book-component-revise',
  canViewBookComponentApprove: 'view-book-component-approve',

  canViewReviewCommentPanel: 'view-review-comment-panel',
  canViewBookComponentPublish: 'view-book-component-publish',
  canViewBookComponentManageTab: 'view-book-component-manage-tab',
  canViewBookComponentAddMember: 'view-book-component-add-member',
  canViewBookComponentRemoveFromTeam: 'view-book-component-remove-from-team',
  canViewBookComponentFileTab: 'view-book-component-file-tab',
  canViewBookComponentSubmit: 'view-book-component-submit',
  canViewBookComponentReloadPreview: 'view-book-component-reload-preview',
  canViewBookComponentUploadSourceFileVersion: 'upload-source-file',
  canViewBookComponentUploadConvertedFileVersion: 'upload-converted-file',
  canViewBookComponentDownloadFileVersion: 'download-file',
  canBookComponentPdfUploadFiles: 'pdf-upload-files',
  canBookComponentPdfDeleteFiles: 'pdf-delete-files',
  canViewBookComponentImage: 'view-image-files',
  canViewBookComponentDownload: 'view-download-files',
  canViewBookComponentSupport: 'view-support-files',
  canViewBookComponentReview: 'view-review-files',
  canViewBookComponentReviewDownload: 'view-review-download',
  canViewBookComponentMetadataTab: 'view-book-component-metadata-tab',
  canViewBookComponentErrorsTab: 'view-book-component-errors-tab',
  canViewBookComponentComment: 'view-book-component-comment',
  canViewVendorTab: 'view-vendor-tab',
  canOpenIssue: 'create-issue',
  canCloseIssue: 'close-issue',
  canCommentOnIssue: 'comment-on-issue',
  canUploadSupplementaryFiles: 'upload-supplementary-files',
  canDeleteSupplementaryFiles: 'delete-supplementary-files',
}

export const PERMISSIONS = {
  [ROLES.orgAdminForOrganisation]: [
    SCOPES.canArchiveBook,
    SCOPES.canArchiveCollection,
    SCOPES.canDownloadBook,
    SCOPES.canPublishBook,
    SCOPES.canApproveUser,
    SCOPES.canCreateBook,
    SCOPES.canCreateOrganization,
    SCOPES.canViewUserTab,
    SCOPES.canAcceptRejectUser,
    SCOPES.canGiveRoleOrgAdmin,
    SCOPES.canGiveRoleEditor,
    SCOPES.canGiveRoleAuthor,
    SCOPES.canGiveRolePreviewer,
    SCOPES.canInviteOrgAdmin,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Collection Manager

    SCOPES.canViewTeamModal,
    SCOPES.canViewSettingModal,
    SCOPES.canViewMetaDataModal,
    SCOPES.canSubmitWholeBooks,
    SCOPES.canReloadPreviewWholeBooks,
    SCOPES.canPublishWholeBooks,
    SCOPES.canDownloadFromCollection,
    SCOPES.canArchiveFromCollection,
    SCOPES.canMoveBooksToGroups,
    SCOPES.canManualOrderCollection,
    SCOPES.canViewCollectionToc,

    // Book Manager
    SCOPES.canBulkUploadChapters,
    SCOPES.canEditBookMetadata,
    SCOPES.canEditBookSettings,
    SCOPES.canViewBookTeamModal,
    SCOPES.canViewBookSettingModal,
    SCOPES.canViewBookMetaDataModal,
    SCOPES.canViewBookToc,
    SCOPES.canSubmitBook,
    SCOPES.canReloadPreviewBook,
    SCOPES.canPublishBook,
    SCOPES.canPublishTocBook,
    SCOPES.canDownloadBook,
    SCOPES.canArchiveBook,
    SCOPES.canBookMoveTo,
    SCOPES.canBookAddPart,
    SCOPES.canManualOrderBook,

    // Book Component
    SCOPES.canViewNewVersion,
    SCOPES.canViewReviewCommentPanel,
    SCOPES.canViewBookComponentPublish,
    SCOPES.canViewBookComponentManageTab,
    SCOPES.canViewBookComponentAddMember,
    SCOPES.canViewBookComponentRemoveFromTeam,
    SCOPES.canViewBookComponentFileTab,
    SCOPES.canViewBookComponentSubmit,
    SCOPES.canViewBookComponentReloadPreview,
    SCOPES.canViewBookComponentUploadSourceFileVersion,
    SCOPES.canViewBookComponentDownloadFileVersion,
    SCOPES.canBookComponentPdfUploadFiles,
    SCOPES.canBookComponentPdfDeleteFiles,
    SCOPES.canViewBookComponentImage,
    SCOPES.canViewBookComponentDownload,
    SCOPES.canViewBookComponentSupport,

    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentReviewDownload,
    SCOPES.canViewBookComponentMetadataTab,
    SCOPES.canViewBookComponentErrorsTab,
    SCOPES.canViewBookComponent,
    SCOPES.canViewBookComponentComment,
    SCOPES.canViewBookComponentVendorTab,
    SCOPES.canViewBookComponentOpenIssue,
    SCOPES.canViewBookComponentCloseIssue,
    SCOPES.canViewBookComponentCommentOnIssue,
    SCOPES.canUploadSupplementaryFiles,
    SCOPES.canDeleteSupplementaryFiles,
  ],

  [ROLES.editorForOrganisation]: [
    SCOPES.canViewDashboard,
    SCOPES.canCreateBook,
    SCOPES.canArchiveBook,
    SCOPES.canGiveRoleAuthor,
    SCOPES.canGiveRolePreviewer,
    SCOPES.canAcceptRejectUser,
    SCOPES.canViewUserTab,
    SCOPES.canViewOrganizationTab, // if member of more than one
    SCOPES.canViewBook,
    // Collection Manager

    // Book Manager
    SCOPES.canViewBookTeamModal,
    SCOPES.canViewBookSettingModal,
    SCOPES.canViewBookMetaDataModal,
    SCOPES.canViewBookToc,
    SCOPES.canDownloadBook,
    SCOPES.canArchiveBook,
  ],

  [ROLES.editorForBook]: [
    SCOPES.canViewBook,

    SCOPES.canViewBookTeamModal,
    SCOPES.canViewBookSettingModal,
    SCOPES.canViewBookMetaDataModal,
    SCOPES.canViewBookToc,
    SCOPES.canDownloadBook,
    SCOPES.canEditBook,
    SCOPES.canEditBookMetadata,
    SCOPES.canEditBookSettings,
    SCOPES.canEditBookTeam,
  ],

  [ROLES.editorForBookComponent]: [
    SCOPES.canViewBook,
    SCOPES.canViewBookTeamModal,
    SCOPES.canViewBookSettingModal,
    SCOPES.canViewBookMetaDataModal,
    SCOPES.canViewBookToc,
    // Book Component
    SCOPES.canViewBookComponent,
    SCOPES.canEditBookComponent,
  ],

  [ROLES.authorForOrganisation]: [
    // Dashboard
    SCOPES.canDownloadBook, // if member of book team
    SCOPES.canCreateOrganization,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Book Manager
    SCOPES.canBulkUploadChapters,
    SCOPES.canSubmitBook,
    SCOPES.canReloadPreviewBook,
    SCOPES.canDownloadBook,
    SCOPES.canViewBookSettingModal, // View only
    SCOPES.canViewBookMetaDataModal, // View only
    SCOPES.canViewBookToc, // View only

    // Book Component
    SCOPES.canViewBookComponentRequestReview,
  ],

  [ROLES.authorForBook]: [
    // Dashboard
    SCOPES.canDownloadBook, // if member of book team
    SCOPES.canCreateOrganization,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Book Manager
    // SCOPES.canBulkUploadChapters,
    // SCOPES.canSubmitBook,
    // SCOPES.canReloadPreviewBook,
    SCOPES.canDownloadBook,
    SCOPES.canViewBookSettingModal, // View only
    SCOPES.canViewBookMetaDataModal, // View only
    SCOPES.canViewBookToc, // View only

    // Book Component
    SCOPES.canViewBookComponentRequestReview,
  ],

  [ROLES.authorForBookComponent]: [
    // Dashboard
    SCOPES.canDownloadBook, // if member of book team
    SCOPES.canCreateOrganization,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Book Manager

    SCOPES.canDownloadBook,
    SCOPES.canViewBookSettingModal, // View only
    SCOPES.canViewBookMetaDataModal, // View only
    SCOPES.canViewBookToc, // View only

    // Book Component
    SCOPES.canViewBookComponentRequestReview,
  ],

  [ROLES.previewerForOrganisation]: [
    // Dashboard
    SCOPES.canCreateOrganization,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Book Component
    SCOPES.canViewBookComponentFileTab,
    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentDownloadFileVersion, // only current Version
    SCOPES.canUploadSupplementaryFiles,
    SCOPES.canDeleteSupplementaryFiles,
    SCOPES.canViewBookComponentRevise,
    SCOPES.canViewBookComponentApprove,
    SCOPES.canViewBookToc, // View only
  ],

  [ROLES.previewerForBook]: [
    // Dashboard
    SCOPES.canCreateOrganization,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Book Component
    SCOPES.canViewBookComponentFileTab,
    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentDownloadFileVersion, // only current Version
    SCOPES.canUploadSupplementaryFiles,
    SCOPES.canDeleteSupplementaryFiles,
    SCOPES.canViewBookComponentRevise,
    SCOPES.canViewBookComponentApprove,
    SCOPES.canViewBookToc, // View only
  ],

  [ROLES.previewerForBookComponent]: [
    // Dashboard
    SCOPES.canCreateOrganization,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Book Component
    SCOPES.canViewBookComponentFileTab,
    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentDownloadFileVersion, // only current Version
    SCOPES.canUploadSupplementaryFiles,
    SCOPES.canDeleteSupplementaryFiles,
    SCOPES.canViewBookComponentRevise,
    SCOPES.canViewBookComponentApprove,
    SCOPES.canViewBookToc, // View only
  ],

  [ROLES.PDF2XMLVendor]: [
    // Dashboard
    SCOPES.canDownloadBook,
    SCOPES.canViewOrganizationTab,

    // Book Manager
    SCOPES.canViewBookSettingModal, // View only
    SCOPES.canViewBookMetaDataModal, // View only
    SCOPES.canReloadPreviewBook,
    SCOPES.canDownloadBook,

    // Book Component
    SCOPES.canViewBookComponent,
    SCOPES.canViewBookComponentImage,
    SCOPES.canViewBookComponentDownload,
    SCOPES.canViewBookComponentSupport,

    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentReviewDownload,
    SCOPES.canViewBookComponentMetadataTab, // View only
    SCOPES.canViewBookComponentErrorsTab,

    SCOPES.canViewBookComponentComment,
    SCOPES.canViewBookComponentVendorTab,
    SCOPES.canViewBookComponentOpenIssue,
    SCOPES.canViewBookComponentCloseIssue,
    SCOPES.canViewBookComponentCommentOnIssue,
    SCOPES.canBookComponentPdfUploadFiles,
    SCOPES.canViewBookComponentUploadSourceFileVersion,
    SCOPES.canViewBookComponentDownloadFileVersion,
    SCOPES.canViewBookComponentFileTab,
    SCOPES.canViewBookComponentReloadPreview,
    SCOPES.canViewReviewCommentPanel,
    SCOPES.canUploadSupplementaryFiles,
  ],
}
