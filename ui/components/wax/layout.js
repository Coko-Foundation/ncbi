/* eslint-disable react/prop-types */

import React from 'react'
import styled from 'styled-components'
import { ComponentPlugin } from 'wax-prosemirror-core'
import { grid, th } from '@pubsweet/ui-toolkit'
import EditorElements from './EditorElements'

const WaxOverlays = ComponentPlugin('waxOverlays')

const Wrapper = styled.div`
  background: ${th('colorBackground')};
  border: 1px solid grey;
  clear: both;
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  width: 100%;
`

const Main = styled.div`
  display: flex;
`

const TopMenu = styled.div`
  background: ${th('colorTextPlaceholder')};
  display: inline-flex;
  flex-grow: 1;
  height: 32px;
  margin-right: 1px;
  user-select: none;
  z-index: 999;

  > div:not(:last-child) {
    border: none;
    ${th('colorFurniture')};
  }

  button > svg {
    fill: ${th('colorPrimary')};
  }
`

const EditorArea = styled.div`
  flex-grow: 1;
`

const WaxSurfaceScroll = styled.div`
  border: none;
  box-sizing: border-box;
  display: flex;
  overflow-y: none;
  position: relative;
  width: 100%;
  /* PM styles for main content*/

  /* stylelint-disable-next-line order/properties-alphabetical-order */
  ${EditorElements}
`

const EditorContainer = styled.div`
  height: 100%;
  width: 100%;

  .ProseMirror {
    border-top: none;
    margin-right: ${grid(1)};
    padding: ${grid(1)};
  }
`

const TopBar = ComponentPlugin('topBar')

const Layout = ({ editor }) => (
  <Wrapper>
    <TopMenu>
      <TopBar />
    </TopMenu>
    <Main>
      <EditorArea>
        <WaxSurfaceScroll>
          <EditorContainer>{editor}</EditorContainer>
        </WaxSurfaceScroll>
      </EditorArea>
    </Main>
    <WaxOverlays />
  </Wrapper>
)

export default Layout
