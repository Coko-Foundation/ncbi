import styled from 'styled-components'
import { th } from '@pubsweet/ui-toolkit'

const FixedLoader = styled.div`
  align-items: center;
  background: #fff;
  border: 1px solid #0b65cb;
  bottom: 10%;
  color: ${th('colorPrimary')};
  display: flex;
  /* stylelint-disable-next-line declaration-no-important */
  height: 54px !important;
  padding: 10px;
  position: fixed;
  right: 2%;

  > svg,
  > span {
    color: ${th('colorPrimary')};
    margin-right: 5px;
  }
`

export default FixedLoader
