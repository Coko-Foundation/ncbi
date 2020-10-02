/* eslint-disable import/no-unresolved */
/* eslint-disable camelcase */
/* eslint-disable no-param-reassign */
/* eslint-disable no-debugger */
/* eslint-disable prettier/prettier */
/* eslint-disable react/prop-types */
import config from 'config'
import React, { useState } from 'react'
import TreeMenu, { ItemComponent } from 'react-simple-tree-menu'
import 'react-simple-tree-menu/dist/main.css'
import styled from 'styled-components'
import { flattenDeep } from 'lodash'
import Modal from 'react-modal'
import { Button } from '@pubsweet/ui'
import { th, darken } from '@pubsweet/ui-toolkit'
import moment from 'moment'

import {
  Modal as CreateModal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from '../../../../components'

Modal.setAppElement('#root')
Modal.defaultStyles.overlay.backgroundColor = 'rgba(0,0,0,0.8)'
const BookTitle = styled.div`
  color: ${th('colorText')};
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
  margin-left: calc(${th('gridUnit')}* 2);
  font-size: 18px;
  text-transform: capitalize;
`
const Authors = styled.div`
  margin-left: calc(${th('gridUnit')}* 2);
  font-size: 18px;
  text-transform: capitalize;
`

const Root = styled.div`
  font-family: ${th('fontInterface')};
`

const StyledModal = styled(Modal)`
  > div {
    width: 100%;
  }
  width: 70%;

  position: fixed;
  top: 50%;
  left: 50%;
  -webkit-transform: translate(-50%, -50%);
  transform: translate(-50%, -50%);
`

const UlStyled = styled.ul`
  margin-left: ${props => props.theme.gridUnit};
  line-height: ${props => props.theme.lineHeightBase};
  font-size: ${props => props.theme.fontSizeHeading6};
  text-transform: capitalize;
  padding-inline-start: 0px;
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
    display: table-cell;
    padding-left: ${props => (props.level > 0 ? '4.5rem' : '0')};
    border-bottom: 0px;
    text-align: left;
    vertical-align: middle;
  }
  .rstm-tree-item--active {
    background: none;
    box-shadow: none;
    color: #333;
  }
  .rstm-tree-item-level1 {
    font-size: ${props => props.theme.fontSizeBaseSmall}!important;
  }
  border-bottom: 1px solid #ccc;
`

export default ({ book, divisions }) => {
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

  const bookComponents = flattenDeep(
    divisions.map(division =>
      division?.bookComponents?.filter(
        bc => bc?.status === 'pre-published' || bc?.status === 'published',
      ),
    ),
  )

  return (
    <Root>
      <Button
        color={th('colorPrimaryDarker')}
        data-test-id="book-toc"
        onClick={e => {
          setIsOpen(true)
        }}
        outline
        size="small"
      >
        Preview TOC
      </Button>

      <StyledModal isOpen={modalIsOpen}>
        <CreateModal>
          <ModalHeader hideModal={() => setIsOpen(false)}>
            <BookTitle>{book && book.title}</BookTitle>
          </ModalHeader>
          <ModalBody>
            <Title> Table of contents</Title>
            <TreeMenuStyled
              data={
                bookComponents &&
                bookComponents.map(item => ({
                  key: item.id,
                  label: (item.title || '').replace(/<[^>]+>/g, ''),
                  nodes:
                    display_headings === 'chapterTitleMainSections'
                      ? (item.metadata.section_titles || []).map(
                          (title, index) => ({
                            key: index,
                            label: (title || '').replace(/<[^>]+>/g, ''),
                          }),
                        )
                      : [],
                  ...item,
                }))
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
                                      `${auth.givenName || ''} ${auth.surname ||
                                        ''}`,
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
        </CreateModal>
      </StyledModal>
    </Root>
  )
}
