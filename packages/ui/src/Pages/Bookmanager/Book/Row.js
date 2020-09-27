/* eslint-disable no-param-reassign */
/* eslint-disable react/no-find-dom-node */
/* eslint-disable react/prop-types */
import React from 'react'
import styled from 'styled-components'
import moment from 'moment'
import { Checkbox, Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { Status } from '../../../components'

const BookComponentStyled = styled.div`
  background-color: ${props =>
    props.checked ? th('colorGreyLight') : 'white'};
  display: flex;
  min-height: 50px;
  border-bottom: 1px solid ${th('colorGreyLight')};
  opacity: ${props => props.opacity};
  flex-direction: column;
  justify-content: space-between;
  margin-left: ${props => (props.marginChildren ? props.marginChildren : '0')};

  :hover {
    cursor: pointer;
  }
`
const Row = styled.div`
  display: flex;
  text-align: left;
  margin-left: ${props => (props.secondData ? '80px' : '0')};
  margin-bottom: ${props => (props.secondData ? '8px' : '0')};
`
const Flex = styled.div`
  display: flex;
`

const Column = styled.div`
  flex-grow: ${props => props.flexgrow};
  flex-basis: 0;
  margin: 0px;
  align-self: center;
  display: flex;
  justify-content: flex-start;
`

const CenterSpan = styled.span`
  margin: 0 8px;
`
const Version = styled.span`
  margin-right: ${th('gridUnit')};
  padding: calc(${th('gridUnit')} / 2);
  background: ${th('colorGreyLight')};
  border-radius: ${th('borderRadius')};
  font-size: ${th('fontSizeBaseSmall')};
`
const Label = styled.span`
  font-size: ${th('fontSizeBaseSmall')};
  span {
    font-weight: 600;
  }
`

const ColumnTitle = styled.div`
  flex: 1 1;
  display: flex;
  justify-content: center;
  flex-direction: column;
  text-align: left;
  padding: 0 0.5em;
  margin: 0px;
  font-weight: ${props => (props.type === 'part' ? 700 : 400)};
`

const RowElement = ({
  row,
  selectedRows,
  check,
  unCheck,
  onRowClick,
  opacity,
  marginChildren,
  children,
  collapsed,
  setCollapsed,
}) => (
  <div
    style={{
      opacity,
    }}
  >
    <BookComponentStyled
      checked={selectedRows.length && selectedRows.find(x => x.id === row.id)}
      marginChildren={marginChildren}
    >
      <Row>
        <Flex>
          {row.componentType === 'part' && (
            <Icon color={th('colorText')} onClick={() => setCollapsed()}>
              {collapsed ? 'chevron-right' : 'chevron-down'}
            </Icon>
          )}
          <Icon color={th('colorText')}> move</Icon>
          <CenterSpan>
            {row.componentType !== 'part' && (
              <Checkbox
                checked={
                  selectedRows.length && selectedRows.find(x => x.id === row.id)
                }
                name="checkbox"
                onChange={event => {
                  if (event.target.checked) {
                    check(row)
                  } else {
                    unCheck(row)
                  }
                }}
              />
            )}
          </CenterSpan>
        </Flex>
        <ColumnTitle
          data-test-id="chapter-title"
          onClick={() => onRowClick(row)}
          type={row.componentType}
        >
          {(row.title || '').replace(/<[^>]+>/g, '')}
        </ColumnTitle>
      </Row>
      {row.componentType !== 'part' && (
        <Row secondData>
          <Column flexgrow={0}>
            <Version>
              V{row.versionName}.{row.fileVersions.length + 1}
            </Version>{' '}
          </Column>
          <Column flexgrow={1}>
            <Status status={row.status} />{' '}
          </Column>
          <Column flexgrow={1}>
            <Label>
              <span> Last Updated: </span>
              {moment
                .utc(row.updated)
                .utcOffset(moment().utcOffset())
                .format('L LT')}
            </Label>
          </Column>{' '}
          <Column flexgrow={1} onClick={() => onRowClick(row)}>
            <CenterSpan>
              <Label>
                <span>Last Published:</span>
                {row.publishedDate
                  ? moment
                      .utc(row.publishedDate)
                      .utcOffset(moment().utcOffset())
                      .format('L LT')
                  : '-'}
              </Label>
            </CenterSpan>
          </Column>
          <Column flexgrow={2}>
            <Label>
              <span> File Name: </span>
              {'test.doc '}
            </Label>
          </Column>
        </Row>
      )}
    </BookComponentStyled>
    {!collapsed ? children : null}
  </div>
)

export default RowElement
