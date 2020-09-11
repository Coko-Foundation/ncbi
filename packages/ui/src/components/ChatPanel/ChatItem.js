/* eslint-disable no-unreachable */
/* eslint-disable react/no-danger */
/* eslint-disable no-unused-expressions */
import React from 'react'
import moment from 'moment'
import { Icon } from '@pubsweet/ui'
import _, { capitalize } from 'lodash'
import { Container, FeedBack, Author, Date, Type, File, Action } from '.'
// eslint-disable-next-line consistent-return
const formatComment = comment => {
  if (comment && comment !== '') {
    const regex = /@\[.+?\]\(.+?\)/gm
    const displayRegex = /@\[.+?\]/g
    const idRegex = /\(.+?\)/g
    const matches = comment.match(regex)
    const arr = []
    matches &&
      matches.forEach(m => {
        const id = m
          .match(idRegex)[0]
          .replace('(', '')
          .replace(')', '')
        let display = m
          .match(displayRegex)[0]
          .replace('@[', '')
          .replace(']', '')

        if (display.charAt(0) === '#') {
          display.replace('[', '')
        } else {
          display = `@${display}`
        }
        arr.push({ display, id })
      })
    const newComment = comment.split(regex)
    let output = ''
    for (let i = 0; i < newComment.length; i += 1) {
      const c = newComment[i]

      if (i === newComment.length - 1) output += c
      else {
        const { display, id } = arr[i]

        const correctDisplay = display.replace('[', '')
        let color = 'rgb(208, 229, 242)'
        display.charAt(0) === '#' ? (color = 'rgb(242, 213, 208)') : null
        output += `${c}<span userId="${id}" style="background: ${color}; color: #686868">${correctDisplay}</span>`
      }
    }
    return output.replace(/\n\r?/g, '<br />')
  }
}
const getUserRole = ({ userId, teams }) => {
  let userRole = {}
  _.forEach(teams, item => {
    _.forEach(item.members, i => {
      i.user.id === userId
        ? (userRole = _.pick(item, ['name', 'role', 'id']))
        : null
    })
  })
  return userRole
}
const [colorRequestReview, colorRequestChanges, colorApprove, colorComment] = [
  '#3685e2',
  '#d75d04',
  '#0f860f',
  '#686868',
]

const FeedBackItem = (item, teams) => {
  const { type, user, role, content, files, created } = item
  const currentUserRole = getUserRole({
    teams,
    userId: user?.id,
  })
  const userRole = !role ? currentUserRole.role : role
  const formatedDate = moment(created).format('DD-MM-YYYY | HH:mm')
  const formatedComment = formatComment(content)
  const author = capitalize(user?.username)
  const fileComp =
    files?.length > 0 ? (
      <Container>
        <Icon color={colorComment} size="2">
          paperclip
        </Icon>
        <File> {files && files[0]?.name}</File>
      </Container>
    ) : null
  switch (type) {
    case 'comment':
      return (
        <FeedBack>
          <Container>
            <Author>
              {author} {userRole ? `(${userRole})` : null}
            </Author>
            <Date>{formatedDate}</Date>
          </Container>
          <div
            dangerouslySetInnerHTML={{
              __html: formatedComment,
            }}
          />
          {fileComp}
        </FeedBack>
      )
      break
    case 'requestChanges':
      return (
        <FeedBack>
          <Container>
            <Author>
              {author} {userRole ? `(${userRole})` : null}
            </Author>
            <Date>{formatedDate}</Date>
          </Container>

          <Type color={colorRequestChanges}>Changes Requested</Type>
          <div
            dangerouslySetInnerHTML={{
              __html: formatedComment,
            }}
          />
          {fileComp}
        </FeedBack>
      )
      break
    case 'requestReview':
      return (
        <FeedBack>
          <Container>
            <Author>
              {author} {userRole ? `(${userRole})` : null}
            </Author>
            <Date>{formatedDate}</Date>
          </Container>

          <Type color={colorRequestReview}>Review Requested</Type>
          <div
            dangerouslySetInnerHTML={{
              __html: formatedComment,
            }}
          />
          {fileComp}
        </FeedBack>
      )
      break
    case 'approve':
      return (
        <FeedBack>
          <Container>
            <Author>
              {author} {userRole ? `(${userRole})` : null}
            </Author>
            <Date>{formatedDate}</Date>
          </Container>
          <Type color={colorApprove}>Approved</Type>
        </FeedBack>
      )
      break
    // case 'previewDate':
    //   return (
    //     <FeedBack>
    //       <Action>
    //         <span>
    //           {content} Preview generated {formatedDate}
    //         </span>
    //       </Action>
    //     </FeedBack>
    //   )
    case 'bot':
      return (
        <Action>
          <span>
            {content} {formatedDate}
          </span>
        </Action>
      )
      break
    // case 'readyToPublish':
    //   return (
    //     <Action>
    //       <span>Ready to publish {formatedDate}</span>
    //     </Action>
    //   )
    //   break
    // case 'published':
    //   return (
    //     <Action>
    //       <span>Published {formatedDate}</span>
    //     </Action>
    //   )
    case 'date':
      return (
        <Action>
          <span> {moment(created).format('ddd, DD MMM,YY')}</span>
        </Action>
      )
    default:
      return (
        <FeedBack>
          <Container>
            <Author>
              {author}
              {userRole ? `(${userRole})` : null}
            </Author>
            <Date>{formatedDate}</Date>
          </Container>
          <div
            dangerouslySetInnerHTML={{
              __html: formatedComment,
            }}
          />
          {fileComp}
        </FeedBack>
      )
  }
}
export default FeedBackItem
