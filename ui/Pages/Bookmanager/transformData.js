/* eslint-disable camelcase */

import get from 'lodash/get'

import { countComponents } from './bookManagerFunctions'

const transformData = (
  data,
  level,
  parentId = null,
  book,
  organizationId,
  divisionName,
) => {
  if (!data || !Array.isArray(data)) return null
  if (data.length === 0) return []

  return data.map(c => {
    const {
      assigneeErrors,
      metadata,
      issues,
      hasWarnings,
      id,
      componentType,
      status,
      updated,
      publishedDate,
      title,
      versionName,
      children,
      convertedFile,
      sourceFiles,
      divisionId,
      // parent,
    } = c

    const { filename, hideInTOC, chapter_number, url } = metadata

    // #region show toc
    let showTOCLabel = false

    const tocStatusShow = [
      'conversion-errors',
      'loading-preview',
      'loading-errors',
      'tagging-errors',
      'preview',
      'published',
    ].includes(c.status)

    if (divisionName === 'body' && tocStatusShow) {
      const orderChaptersBy = book?.settings?.toc?.order_chapters_by

      if (orderChaptersBy === 'title') {
        showTOCLabel = get(c, 'title') === 'Untitled'
      } else if (orderChaptersBy === 'date_desc') {
        showTOCLabel = !(
          get(c, 'metadata.date_publication', null) ||
          get(c, 'metadata.date_updated', null) ||
          get(c, 'metadata.date_created', null)
        )
      } else if (orderChaptersBy !== 'manual' && c.componentType !== 'part') {
        // To get here, the order_chpaters_by === 'number'
        // so we need to check the existence of the chapter_number
        // in metadata AND that chapter_number endswith a number
        showTOCLabel = get(c, 'metadata.chapter_number')
        showTOCLabel = !showTOCLabel || !showTOCLabel.replace(/\D/g, '')
      }
    }
    // #endregion show toc

    // #region review data
    let reviewData = {}

    if (c.status === 'in-review') {
      if (c.reviewsResponse) {
        const approved = c.reviewsResponse.filter(
          item => item.decision === 'approve',
        ).length

        const revise = c.reviewsResponse.filter(
          item => item.decision === 'requestChanges',
        ).length

        reviewData = { approved, revise }
      }
    }
    // #endregion review data

    const isDuplicate =
      countComponents({
        type: c.componentType,
        id: c.id,
        bookComponents: book?.bookComponents || [],
      }) > 1

    const showAssigneeErrors =
      [
        'error',
        'submission-errors',
        'conversion-errors',
        'loading-errors',
      ].includes(c.status) && (c.assigneeErrors || []).length > 0

    let transformedChildren = []
    if (children)
      transformedChildren = transformData(
        children,
        level + 1,
        id,
        book,
        organizationId,
        divisionName,
      )

    const href = `/organizations/${organizationId}/bookmanager/${book.id}/${c.bookComponentVersionId}#${c.parentId}`

    return {
      assigneeErrors,
      chapterNumber: chapter_number,
      children: transformedChildren,
      convertedFileStatus: convertedFile.length > 0 && convertedFile[0].status,
      divisionId,
      sourceFileStatus: sourceFiles.length > 0 && sourceFiles[0].status,
      filename,
      hasSourceFile: sourceFiles.length > 0,
      hasConvertedFile: convertedFile.length > 0,
      hasIssues: issues && issues.length > 0,
      hasWarnings,
      href,
      id,
      isApproved: reviewData.approved,
      // isDropTarget,
      isDuplicate,
      isHiddenInTOC: hideInTOC,
      isMissingFromTOC: showTOCLabel,
      isPart: componentType === 'part',
      isUnderRevision: reviewData.revise,
      key: `${parentId ? `${parentId}.` : ''}${id}`,
      lastPublished: publishedDate,
      lastUpdated: updated,
      level,
      parentId,
      previewLink: url,
      showAssigneeErrors,
      status,
      title,
      version: versionName,
    }
  })
}

export default transformData
