/* eslint-disable react/prop-types */
/* stylelint-disable order/properties-alphabetical-order */
import React from 'react'
import styled from 'styled-components'
import { ComponentPlugin } from 'wax-prosemirror-core'
import { grid, th } from '@pubsweet/ui-toolkit'
import EditorElements from './EditorElements'

const WaxOverlays = ComponentPlugin('waxOverlays')

const Wrapper = styled.div`
  background: ${th('colorBackground')};
  border: 1px solid grey;
  display: flex;
  flex-direction: column;
  font-family: ${th('fontInterface')};
  font-size: ${th('fontSizeBase')};
  flex-wrap: wrap;
  width: 100%;
  clear: both;
`

const Main = styled.div`
  display: flex;
`

const TopMenu = styled.div`
  background: ${th('colorWhite')};
  border-bottom: ${th('borderWidth')} ${th('borderStyle')} ${th('colorBorder')};
  margin-right: 1px;
  display: inline-flex;
  height: 32px;
  flex-grow: 1;
  user-select: none;
  z-index: 999;

  > div:not(:last-child) {
    border: none;
    ${th('colorFurniture')};
  }
`

const EditorArea = styled.div`
  flex-grow: 1;
`

const WaxSurfaceScroll = styled.div`
  box-sizing: border-box;
  display: flex;
  overflow-y: none;
  position: relative;
  border: none;
  width: 100%;
  /* PM styles  for main content*/

  ${EditorElements}
`

const EditorContainer = styled.div`
  height: 100%;
  width: 100%;

  .ProseMirror {
    border-top: none;
    padding: ${grid(1)};
    padding-top: 0;
    margin-right: ${grid(1)};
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
