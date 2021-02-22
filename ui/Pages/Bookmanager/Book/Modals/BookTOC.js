/* eslint-disable react/no-danger */
/* eslint-disable react/jsx-props-no-spreading */
/* eslint-disable react/jsx-key */
/* eslint-disable import/no-unresolved */
/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
/* stylelint-disable declaration-no-important */
import config from 'config'
import React, { useState } from 'react'
import TreeMenu, { ItemComponent } from 'react-simple-tree-menu'
import 'react-simple-tree-menu/dist/main.css'
import styled from 'styled-components'
import { cloneDeep } from 'lodash'
import { H3 } from '@pubsweet/ui'
import { th, darken, grid } from '@pubsweet/ui-toolkit'
import moment from 'moment'

import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Button,
} from '../../../../components'

const BookTitle = styled(H3)`
  color: #686868;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeHeading5')};
  font-weight: bold;
  margin: 0;
`

const Title = styled.div`
  color: ${th('colorText')};
  font-family: ${th('fontInterface')};
  margin: 0;
`

const ChapterDate = styled.div`
  font-size: 16px;
`

const AltTitle = styled.div`
  color: ${darken('colorPrimary', 0.5)};
  font-size: 18px;
  margin-left: calc(${th('gridUnit')}* 2);
  /* text-transform: capitalize; */
`

const Authors = styled.div`
  font-size: 18px;
  margin-left: calc(${th('gridUnit')}* 2);
  /* text-transform: capitalize; */
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
  padding-right: ${grid(1)};
`

const UlStyled = styled.ul`
  font-size: ${props => props.theme.fontSizeHeading6};
  line-height: ${props => props.theme.lineHeightBase};
  margin-left: ${props => props.theme.gridUnit};
  padding-inline-start: 0px;
  /* text-transform: capitalize; */
`

const TreeMenuStyled = styled(TreeMenu)`
  :focus {
    box-shadow: none;
    outline: none;
  }
  outline: none;
`

const LiStyled = styled.div`
  > li {
    border-bottom: 0px;
    display: table-cell;
    padding-left: ${props => (props.level > 0 ? '4.5rem' : '0')};
    text-align: left;
    vertical-align: middle;
  }

  .rstm-tree-item--active {
    background: none;
    box-shadow: none;
    color: #333;
  }

  .rstm-tree-item-level1 {
    font-size: ${props => props.theme.fontSizeBaseSmall} !important;
  }

  border-bottom: 1px solid #ccc;
`

const createTreeStructure = (
  allBookComponents,
  bookComponent,
  display_headings,
) => {
  let nodes = []

  if (bookComponent.componentType === 'part') {
    nodes = bookComponent.bookComponents
      .map(bc => {
        const foundBc = allBookComponents.find(bcall => (bcall || {}).id === bc)

        const foundIndex = allBookComponents.findIndex(
          bcall => (bcall || {}).id === bc,
        )

        if (foundBc) {
          allBookComponents[foundIndex] = null
          return createTreeStructure(
            allBookComponents,
            foundBc,
            display_headings,
          )
        }

        return null
      })
      .filter(el => el != null)
  } else if (display_headings === 'chapterTitleMainSections') {
    nodes = (bookComponent.metadata.section_titles || []).map(
      (title, index) => ({
        key: index,
        label: (title || '').replace(/<[^>]+>/g, ''),
      }),
    )
  }

  return {
    key: bookComponent.id,
    label: (bookComponent.title || '').replace(/<[^>]+>/g, ''),
    nodes,
    ...bookComponent,
  }
}

export default ({ book }) => {
  const [modalIsOpen, setIsOpen] = useState(false)

  const {
    alt_title = false,
    author = false,
    date_created = null,
    date_updated = null,
    display_headings = 'chapterTitle',
    // group_chapters_in_parts,
    // order_chapters_by,
    // order_parts_by,
    subtitle = false,
  } = ((book || {}).settings || {}).toc || {}

  const bookComponents = []

  book.divisions.forEach(division => {
    return division?.bookComponents?.forEach(bcId => {
      const foundBc = book.bookComponents.find(bc => bc.id === bcId)

      if (
        foundBc?.status === 'pre-published' ||
        foundBc?.status === 'published' ||
        foundBc?.componentType === 'part'
      ) {
        bookComponents.push(foundBc)
      }
    })
  })

  const allBookComponents = cloneDeep(bookComponents)

  const tocTree = bookComponents
    .map(bc => {
      return createTreeStructure(allBookComponents, bc, display_headings)
    })
    .filter(tree => {
      return (
        allBookComponents.findIndex(bcall => (bcall || {}).id === tree.key) >= 0
      )
    })

  return (
    <Root>
      <Button
        data-test-id="book-toc"
        onClick={e => {
          setIsOpen(true)
        }}
        outlined
        status="primary"
      >
        Preview TOC
      </Button>

      <Modal isOpen={modalIsOpen}>
        <ModalHeader hideModal={() => setIsOpen(false)}>
          <BookTitle>{book && book.title}</BookTitle>
        </ModalHeader>
        <ModalBody>
          <Title> Table of contents</Title>
          <TreeMenuStyled
            data={
              tocTree
              // bookComponents &&
              // bookComponents.map(item => ({
              //   key: item.id,
              //   label: (item.title || '').replace(/<[^>]+>/g, ''),
              //   nodes:
              //     display_headings === 'chapterTitleMainSections'
              //       ? (item.metadata.section_titles || []).map(
              //           (title, index) => ({
              //             key: index,
              //             label: (title || '').replace(/<[^>]+>/g, ''),
              //           }),
              //         )
              //       : [],
              //   ...item,
              // }))
            }
            hasSearch={false}
          >
            {({ items }) => (
              <UlStyled>
                {(items || []).map(props => (
                  <LiStyled level={props.level}>
                    <ItemComponent {...props} />
                    {props.level < 1 && (
                      <>
                        <AltTitle>
                          {alt_title ? (props.metadata || {}).alt_title : ''}
                        </AltTitle>
                        <AltTitle>
                          {subtitle && (props.metadata || {}).sub_title
                            ? `Subtitle: ${props.metadata.sub_title}`
                            : ''}
                        </AltTitle>

                        <Authors>
                          {author
                            ? ((props.metadata || {}).author || [])
                                .map(
                                  auth =>
                                    `${auth.givenName || ''} ${
                                      auth.surname || ''
                                    }`,
                                )
                                .join(', ')
                            : ''}
                        </Authors>
                        <ChapterDate>
                          {date_created && (props.metadata || {}).date_created
                            ? `Created: ${moment(
                                (props.metadata || {}).date_created,
                              ).format('LL')} `
                            : ' '}
                          {date_updated && (props.metadata || {}).date_updated
                            ? ` Last Update: ${moment(
                                (props.metadata || {}).date_updated,
                              ).format('LL')}`
                            : ' '}
                        </ChapterDate>
                      </>
                    )}
                  </LiStyled>
                ))}
              </UlStyled>
            )}
          </TreeMenuStyled>
        </ModalBody>
        <ModalFooter>
          <Button
            data-test-id="cancel-book-toc"
            onClick={() => setIsOpen(false)}
          >
            Close
          </Button>
          <Button
            data-test-id="cancel-book-toc"
            onClick={() => {
              const link = `${config['pubsweet-client'].baseUrl}/downloadTocXml?id=${book.id}`
              window.open(link)
            }}
          >
            Download
          </Button>
        </ModalFooter>
      </Modal>
    </Root>
  )
}
