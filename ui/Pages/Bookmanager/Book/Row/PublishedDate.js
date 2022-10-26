/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'
import moment from 'moment'
import { useQuery } from '@apollo/client'
import query from '../../graphql'
import { getLongDate } from '../../../../common/utils'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const CenterSpan = styled.span`
  align-items: center;
  display: flex;
  margin: 0 8px;
`

const Label = styled.span`
  align-items: center;
  background: ${props =>
    props.reverseColor ? th('colorText') : 'transparent'};
  border-radius: 16px;
  color: ${props =>
    props.reverseColor ? th('colorTextReverse') : th('colorText')};
  display: flex;
  font-size: ${th('fontSizeBaseSmall')};
  height: min-content;
  justify-content: center;
  padding: 0 8px;

  span {
    font-weight: 600;
    padding: 0 4px;
  }
`

const publishedDate = versions => {
  let publishedVersions = []

  const Published = [...versions].reverse()

  Published.forEach(published => {
    publishedVersions = publishedVersions.concat(
      published.convertedFile
        .filter(fv => fv.status === 'published')
        .map(fv => ({
          ...fv,
          publishedDate: published.publishedDate,
          majorVersion: published.versionName || 1,
        })),
    )
  })

  return publishedVersions.length ? publishedVersions[0] : null
}

const LastPublishedDate = props => {
  const { row } = props

  const { data, loading } = useQuery(query.GET_BOOK_COMPONENT_PUBLISHED, {
    variables: { id: row.bookComponentVersionId },
  })

  if (loading || !row) return <span>Loading date...</span>

  const { publishedVersions } = data.getBookComponent

  const publishObject = publishedDate(publishedVersions)
  return (
    <Wrapper>
      <CenterSpan>
        <Label>
          <span>Last Published:</span>
          <span
            title={
              publishObject ? getLongDate(publishObject.publishedDate) : ''
            }
          >
            {publishObject
              ? `${moment(publishObject.publishedDate).fromNow()} (V${
                  publishObject.majorVersion
                }.${publishObject.versionName})`
              : '-'}
          </span>
        </Label>
      </CenterSpan>
    </Wrapper>
  )
}

export default LastPublishedDate
