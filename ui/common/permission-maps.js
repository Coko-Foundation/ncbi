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
  canViewDashboard: 'view-dashboard',
  canViewBook: 'view-book',
  canViewBookComponent: 'view-book-component',

  canEditBook: 'edit-book',
  canEditBookMetadata: 'edit-book-metadata',
  canEditCollection: 'edit-collection',

  // Dashboard

  canViewOrganizationTab: 'view-organization-tab',
  canViewOrganizationModal: 'view-organization-modal',
  canViewUserTab: 'view-user-tab',
  canGiveRoleSysAdmin: 'edit-role-sysadmin',
  canGiveRolePDF2XML: 'edit-role-PDF2XML',
  canAcceptRejectUser: 'accept-reject-user',
  canGiveRoleOrgAdmin: 'edit-role-orgAdmin',
  canGiveRoleEditor: 'edit-role-editor',
  canGiveRoleAuthor: 'edit-role-author',
  canGiveRolePreviewer: 'edit-role-previewer',
  canInviteOrgAdmin: 'invite-orgAdmin',
  canCreateBook: 'create-book',
  canCreateCollection: 'create-collection',
  canApproveUser: 'approve-user',
  canPublishBook: 'publish-book',
  canDownloadBook: 'download-bok',
  canDeleteCollection: 'delete-collection',
  canArchiveBook: 'archive-book',
  canArchiveCollection: 'archive-collection',
  canDeleteBook: 'delete-book',

  // Collection Manager

  canViewCollectionTeamModal: 'view-collection-team-modal', // (not developed yet)
  canViewCollectionSettingModal: 'view-collection-setting-modal',
  canViewCollectionMetaDataModal: 'view-collection-metadata-modal',
  canSubmitWholebooks: 'submit-wholebooks',
  canReloadPreviewWholebooks: 'reload-preview-wholebooks',
  canPublishWholebooks: 'publish-wholebooks',
  canDownloadFromCollection: 'download-from-collection', // (not developed yet)
  canArchiveFromCollection: 'archive-from-collection', // (not developed yet)
  canDeleteFromCollection: 'delete-from-collection', // (not developed yet)
  canMoveBooksToGroups: 'move-books-to-groups',
  canCollectionOrderByDragDrop: 'collection-order-by-drag-drop',
  canViewCollectionToc: 'view-collection-toc',
  canPublishCollectionToc: 'publish-collection-toc',

  // Book Manager
  canUploadChaptersModal: 'upload-chapters-modal',
  canViewBookTeamModal: 'view-book-team-modal',
  canViewBookSettingModal: 'view-book-setting-modal',
  canViewBookMetaDataModal: 'view-book-metadata-modal',
  canViewBookToc: 'view-book-toc',
  canBookSubmit: 'book-submit',
  canBookReloadPreview: 'book-reload-preview',
  canBookPublish: 'book-publish',
  canBookPublishToc: 'book-publish-toc',
  canBookDownload: 'book-download',
  canBookArchive: 'book-archive',
  canBookDelete: 'book-delete',
  canBookMoveTo: 'book-move-to',
  canBookAddPart: 'book-add-part',
  canBookOrderByDragDrop: 'book-order-by-drag-drop',

  // Book Component
  canViewNewVersion: 'view-new-version',
  canViewPreviewTab: 'view-preview-tab',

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
  canViewBookComponentUploadSourceFileVersion:
    'view-book-component-upload-source-file-version',
  canViewBookComponentUploadConvertedFileVersion:
    'view-book-component-upload-converted-file-version',
  canViewBookComponentDownloadFileVersion:
    'view-book-component-download-file-version',
  canBookComponentPdfUploadFiles: 'book-component-pdf-upload-files',
  canBookComponentPdfDeleteFiles: 'book-component-pdf-delete-files',
  canViewBookComponentImage: 'view-book-component-image',
  canViewBookComponentDownload: 'view-book-component-download',
  canViewBookComponentSupport: 'view-book-component-support',
  canViewBookComponentSupportDownload: 'view-book-component-support-download',
  canViewBookComponentReview: 'view-book-component-review',
  canViewBookComponentReviewDownload: 'view-book-component-review-download',
  canViewBookComponentMetadataTab: 'view-book-component-metadata-tab',
  canViewBookComponentErrorsTab: 'view-book-component-errors-tab',
  canViewBookComponentView: 'view-book-component-view',
  canViewBookComponentComment: 'view-book-component-comment',
  canViewBookComponentVendorTab: 'view-book-component-vendor-tab',
  canViewBookComponentOpenIssue: 'view-book-component-open-issue',
  canViewBookComponentCloseIssue: 'view-book-component-close-issue',
  canViewBookComponentCommentOnIssue: 'view-book-component-comment-on-issue',
  canViewBookComponentSupplementaryUploadFiles:
    'view-book-component-supplementary-upload-files',
  canViewBookComponentSupplementaryDeleteFiles:
    'view-book-component-supplementary-delete-files',
}

export const PERMISSIONS = {
  [ROLES.sysAdmin]: [
    SCOPES.canViewBook,
    SCOPES.canCreateBook,
    SCOPES.canCreateCollection,
    SCOPES.canEditBook,
    SCOPES.canEditBookMetadata,
    SCOPES.canEditCollection,
    SCOPES.canDeleteBook,
    SCOPES.canDeleteCollection,
    SCOPES.canDownloadBook,
    SCOPES.canPublishBook,
    SCOPES.canArchiveBook,
    SCOPES.canArchiveCollection,
    SCOPES.canViewUserTab,
    SCOPES.canGiveRoleSysAdmin,
    SCOPES.canGiveRolePDF2XML,
    SCOPES.canAcceptRejectUser,
    SCOPES.canGiveRoleOrgAdmin,
    SCOPES.canGiveRoleEditor,
    SCOPES.canGiveRoleAuthor,
    SCOPES.canGiveRolePreviewer,
    SCOPES.canInviteOrgAdmin,
    SCOPES.canViewOrganizationTab,

    // Collection Manager
    SCOPES.canViewTeamModal,
    SCOPES.canViewSettingModal,
    SCOPES.canViewMetaDataModal,
    SCOPES.canSubmitWholebooks,
    SCOPES.canReloadPreviewWholebooks,
    SCOPES.canPublishWholebooks,
    SCOPES.canDownloadFromCollection,
    SCOPES.canArchiveFromCollection,
    SCOPES.canDeleteFromCollection,
    SCOPES.canMoveBooksToGroups,
    SCOPES.canCollectionOrderByDragDrop,
    SCOPES.canViewCollectionToc,
    SCOPES.canPublishCollectionToc,

    // Book Manager
    SCOPES.canUploadChaptersModal,
    SCOPES.canViewBookTeamModal,
    SCOPES.canViewBookSettingModal,
    SCOPES.canViewBookMetaDataModal,
    SCOPES.canViewBookToc,
    SCOPES.canBookSubmit,
    SCOPES.canBookReloadPreview,
    SCOPES.canBookPublish,
    SCOPES.canBookPublishToc,
    SCOPES.canBookDownload,
    SCOPES.canBookArchive,
    SCOPES.canBookDelete,
    SCOPES.canBookMoveTo,
    SCOPES.canBookAddPart,
    SCOPES.canBookOrderByDragDrop,

    // Book Component
    SCOPES.canViewNewVersion,
    SCOPES.canViewPreviewTab,
    SCOPES.canViewReviewCommentPanel,
    SCOPES.canViewBookComponentPublish,
    SCOPES.canViewBookComponentManageTab,
    SCOPES.canViewBookComponentAddMember,
    SCOPES.canViewBookComponentRemoveFromTeam,
    SCOPES.canViewBookComponentFileTab,
    SCOPES.canViewBookComponentSubmit,
    SCOPES.canViewBookComponentReloadPreview,
    SCOPES.canViewBookComponentUploadSourceFileVersion,
    SCOPES.canViewBookComponentUploadConvertedFileVersion,
    SCOPES.canViewBookComponentDownloadFileVersion,
    SCOPES.canBookComponentPdfUploadFiles,
    SCOPES.canBookComponentPdfDeleteFiles,
    SCOPES.canViewBookComponentImage,
    SCOPES.canViewBookComponentDownload,
    SCOPES.canViewBookComponentSupport,
    SCOPES.canViewBookComponentSupportDownload,
    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentReviewDownload,
    SCOPES.canViewBookComponentMetadataTab,
    SCOPES.canViewBookComponentErrorsTab,
    SCOPES.canViewBookComponentView,
    SCOPES.canViewBookComponentComment,
    SCOPES.canViewBookComponentVendorTab,
    SCOPES.canViewBookComponentOpenIssue,
    SCOPES.canViewBookComponentCloseIssue,
    SCOPES.canViewBookComponentCommentOnIssue,
    SCOPES.canViewBookComponentSupplementaryUploadFiles,
    SCOPES.canViewBookComponentSupplementaryDeleteFiles,
  ],

  [ROLES.orgAdminForOrganisation]: [
    SCOPES.canArchiveBook,
    SCOPES.canArchiveCollection,
    SCOPES.canDownloadBook,
    SCOPES.canPublishBook,
    SCOPES.canApproveUser,
    SCOPES.canCreateBook,
    SCOPES.canViewOrganizationModal,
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
    SCOPES.canSubmitWholebooks,
    SCOPES.canReloadPreviewWholebooks,
    SCOPES.canPublishWholebooks,
    SCOPES.canDownloadFromCollection,
    SCOPES.canArchiveFromCollection,
    SCOPES.canMoveBooksToGroups,
    SCOPES.canCollectionOrderByDragDrop,
    SCOPES.canViewCollectionToc,

    // Book Manager
    SCOPES.canUploadChaptersModal,
    SCOPES.canViewBookTeamModal,
    SCOPES.canViewBookSettingModal,
    SCOPES.canViewBookMetaDataModal,
    SCOPES.canViewBookToc,
    SCOPES.canBookSubmit,
    SCOPES.canBookReloadPreview,
    SCOPES.canBookPublish,
    SCOPES.canBookPublishToc,
    SCOPES.canBookDownload,
    SCOPES.canBookArchive,
    SCOPES.canBookMoveTo,
    SCOPES.canBookAddPart,
    SCOPES.canBookOrderByDragDrop,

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
    SCOPES.canViewBookComponentSupportDownload,
    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentReviewDownload,
    SCOPES.canViewBookComponentMetadataTab,
    SCOPES.canViewBookComponentErrorsTab,
    SCOPES.canViewBookComponentView,
    SCOPES.canViewBookComponentComment,
    SCOPES.canViewBookComponentVendorTab,
    SCOPES.canViewBookComponentOpenIssue,
    SCOPES.canViewBookComponentCloseIssue,
    SCOPES.canViewBookComponentCommentOnIssue,
    SCOPES.canViewBookComponentSupplementaryUploadFiles,
    SCOPES.canViewBookComponentSupplementaryDeleteFiles,
  ],

  [ROLES.editorForOrganisation]: [
    SCOPES.canViewDashboard,
    SCOPES.canCreateBook,
    SCOPES.canArchiveBook,
    SCOPES.canArchiveCollection, // if member of book team
    SCOPES.canDownloadBook, // if member of book team
    SCOPES.canPublishBook, // if member of book team
    SCOPES.canGiveRoleAuthor,
    SCOPES.canGiveRolePreviewer,
    SCOPES.canAcceptRejectUser,
    SCOPES.canViewUserTab,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Collection Manager

    SCOPES.canViewTeamModal, // if editor of collection team
    SCOPES.canViewSettingModal, // if editor of collection team
    SCOPES.canViewMetaDataModal, // if editor of collection team
    SCOPES.canSubmitWholebooks, // if editor of collection team
    SCOPES.canReloadPreviewWholebooks, // if editor of collection team
    SCOPES.canPublishWholebooks, // if editor of collection team
    SCOPES.canDownloadFromCollection, // if editor of collection team
    SCOPES.canArchiveFromCollection, // if editor of collection team
    SCOPES.canMoveBooksToGroups, // if editor of collection team
    SCOPES.canCollectionOrderByDragDrop, // if editor of collection team
    SCOPES.canViewCollectionToc, // if editor of collection team

    // Book Manager
    SCOPES.canUploadChaptersModal, // if member of book  team
    SCOPES.canViewBookTeamModal, // if member of book  team
    SCOPES.canViewBookSettingModal, // if member of book  team
    SCOPES.canViewBookMetaDataModal, // if member of book  team
    SCOPES.canViewBookToc, // if member of book  team
    SCOPES.canBookSubmit, // if member of book  team
    SCOPES.canBookReloadPreview, // if member of book  team
    SCOPES.canBookPublish, // if member of book  team
    SCOPES.canBookPublishToc, // if member of book  team
    SCOPES.canBookDownload,
    SCOPES.canBookArchive,
    SCOPES.canBookMoveTo, // if member of book  team
    SCOPES.canBookAddPart, // if member of book  team
    SCOPES.canBookOrderByDragDrop, // if member of book  team

    // Book Component
    SCOPES.canViewNewVersion, // if member of book or book component team
    SCOPES.canViewBookComponentRequestReview, // if member of book or book component team
    SCOPES.canViewReviewCommentPanel, // if member of book or book component team
    SCOPES.canViewBookComponentPublish, // if member of book or book component team
    SCOPES.canViewBookComponentManageTab, // if member of book or book component team
    SCOPES.canViewBookComponentAddMember, // if member of book or book component team
    SCOPES.canViewBookComponentRemoveFromTeam, // if member of book or book component team
    SCOPES.canViewBookComponentFileTab, // if member of book or book component team
    SCOPES.canViewBookComponentSubmit, // if member of book or book component team
    SCOPES.canViewBookComponentReloadPreview, // if member of book or book component team
    SCOPES.canViewBookComponentUploadSourceFileVersion, // if member of book or book component team
    SCOPES.canViewBookComponentDownloadFileVersion, // if member of book or book component team
    SCOPES.canBookComponentPdfUploadFiles, // if member of book or book component team
    SCOPES.canBookComponentPdfDeleteFiles, // if member of book or book component team
    SCOPES.canViewBookComponentImage, // if member of book or book component team
    SCOPES.canViewBookComponentDownload, // if member of book or book component team
    SCOPES.canViewBookComponentSupport, // if member of book or book component team
    SCOPES.canViewBookComponentSupportDownload, // if member of book or book component team
    SCOPES.canViewBookComponentReview, // if member of book or book component team
    SCOPES.canViewBookComponentReviewDownload, // if member of book or book component team
    SCOPES.canViewBookComponentMetadataTab, // if member of book or book component team
    SCOPES.canViewBookComponentErrorsTab, // if member of book or book component team
    SCOPES.canViewBookComponentView, // if member of book or book component team
    SCOPES.canViewBookComponentComment, // if member of book or book component team
    SCOPES.canViewBookComponentSupplementaryUploadFiles, // if member of book or book component team
    SCOPES.canViewBookComponentSupplementaryDeleteFiles, // if member of book or book component team
  ],

  [ROLES.authorForOrganisation]: [
    // Dashboard
    SCOPES.canDownloadBook, // if member of book team
    SCOPES.canViewOrganizationModal,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Book Manager
    SCOPES.canUploadChaptersModal,
    SCOPES.canBookSubmit,
    SCOPES.canBookReloadPreview,
    SCOPES.canBookDownload,
    SCOPES.canViewBookSettingModal, // View only
    SCOPES.canViewBookMetaDataModal, // View only
    SCOPES.canViewBookToc, // View only

    // Book Component
    SCOPES.canViewBookComponentRequestReview,
  ],

  [ROLES.previewerForOrganisation]: [
    // Dashboard
    SCOPES.canViewOrganizationModal,
    SCOPES.canViewOrganizationTab, // if member of more than one

    // Book Component
    SCOPES.canViewBookComponentFileTab,
    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentDownloadFileVersion, // only current Version
    SCOPES.canViewBookComponentSupplementaryUploadFiles,
    SCOPES.canViewBookComponentSupplementaryDeleteFiles,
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
    SCOPES.canBookReloadPreview,
    SCOPES.canBookDownload,

    // Book Component
    SCOPES.canViewBookComponentImage,
    SCOPES.canViewBookComponentDownload,
    SCOPES.canViewBookComponentSupport,
    SCOPES.canViewBookComponentSupportDownload,
    SCOPES.canViewBookComponentReview,
    SCOPES.canViewBookComponentReviewDownload,
    SCOPES.canViewBookComponentMetadataTab, // View only
    SCOPES.canViewBookComponentErrorsTab,
    SCOPES.canViewBookComponentView,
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
    SCOPES.canViewPreviewTab,
    SCOPES.canViewBookComponentSupplementaryUploadFiles,
  ],
}
