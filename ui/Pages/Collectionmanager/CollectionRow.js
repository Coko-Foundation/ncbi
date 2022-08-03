/* eslint-disable prefer-destructuring */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-param-reassign */
/* eslint-disable react/prop-types */
import React, { forwardRef, useImperativeHandle, useRef } from 'react'
import styled from 'styled-components'
import moment from 'moment'
import { cloneDeep, isEmpty } from 'lodash'
import { DragSource, DropTarget } from 'react-dnd'
import { th, grid } from '@pubsweet/ui-toolkit'
import * as icons from 'react-feather'
import { Status, Checkbox } from '../../components'
import { Icon, SvgIcon, TOCLabel } from '../../components/common'
import DisplayInlineEditor from '../../components/wax/DisplayInlneEditor'

// #region  Styles
const Wrapper = styled.div`
  opacity: ${props => (props.hide ? 0 : 1)};
`

const BookComponentStyled = styled.div`
  background-color: ${props =>
    props.checked ? th('colorTextPlaceholder') : 'none'};
  border-bottom: 1px solid ${th('colorTextPlaceholder')};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  opacity: ${props => props.opacity};
  padding: 8px;
  padding-left: ${props => (props.marginChildren ? props.marginChildren : '0')};

  :hover {
    cursor: pointer;
  }
`

const Row = styled.div`
  box-sizing: border-box;
  display: flex;
  flex-flow: row wrap;
  justify-content: space-between;
  margin-left: 8px;
  text-align: left;
`

const Flex = styled.div`
  align-items: center;
  display: flex;
`

const Volume = styled.div`
  align-content: flex-start;
  display: flex;
  height: 100%;
  justify-content: center;
  min-width: 55px;
  padding-left: ${grid(1)};
  padding-right: ${grid(1)};
`

const Column = styled.div`
  align-items: center;
  display: flex;
`

const CenterSpan = styled.span`
  align-items: center;
  display: flex;
  margin: 0 8px;
`

const Label = styled.span`
  align-items: center;
  background: ${props =>
    props.reverseColor ? th('colorText') : th('colorBackground')};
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

const ColumnTitle = styled.div`
  align-items: center;
  display: flex;
  flex: 1 1;
  flex-direction: row;
  font-weight: ${props => (props.type === 'customGroup' ? 700 : 400)};
  margin: 0px;
  text-align: left;
`

const Organiation = styled.div`
  align-items: center;
  color: #000000;
  display: flex;
  font-size: 12px;
  margin-right: 10px;
`

const Version = styled.div`
  align-items: center;
  background-color: #f2f2f2;
  border-radius: 3px;
  color: #000000;
  display: table;
  font-size: 12px;
  font-weight: bold;
  letter-spacing: 0.5px;
`

const MoveIconContainer = styled.span`
  cursor: grab;
  display: inline-flex;
  padding: ${grid(0.5)};

  svg {
    height: calc(${props => props.size} * ${th('gridUnit')});
    stroke: ${props => props.color || props.theme.colorText};
    width: calc(${props => props.size} * ${th('gridUnit')});
  }
`

const ColumnDates = styled.div`
  align-items: center;
  display: flex;
  flex: 0 0 230px;
  justify-content: flex-start;
`

const ColumnLabel = styled.div`
  align-items: center;
  display: flex;
  flex: 0 0 70px;
  justify-content: flex-start;
`
// #endregion

const MoveIcon = forwardRef(
  ({ children, color, size = 3, theme, ...props }, ref) => {
    const icon = icons.Move

    return (
      <MoveIconContainer
        color={th('colorText')}
        ref={ref}
        role="img"
        size={size}
      >
        {icon ? icon({}) : ''}
      </MoveIconContainer>
    )
  },
)

const Title = styled.div`
  margin-left: ${grid(1)};
`

// eslint-disable-next-line no-unused-vars
const publishedDate = row => {
  // eslint-disable-next-line no-shadow
  const date = moment
    .utc(row.publishedDate)
    .utcOffset(moment().utcOffset())
    .format('L LT')

  return row.publishedDate ? `${date} ` : '-'
}

const RowElement = React.forwardRef(
  (
    {
      row,
      index,
      selectedRows = [],
      check,
      unCheck,
      onRowClick,
      showTOCLabel,
      marginChildren,
      orderSetting,
      children,
      collapsed,
      setCollapsed,
      disableCheck,
      isDragging,
      isOver,
      connectDragPreview,
      connectDragSource,
      connectDropTarget,
      canDrag,
    },
    ref,
  ) => {
    const elementRef = useRef(null)
    const dragHandlerRef = useRef(null)

    let isChecked = !!(
      selectedRows.length && selectedRows.find(x => x.id === row.id)
    )
    connectDragSource(dragHandlerRef)
    connectDragPreview(elementRef)
    connectDropTarget(elementRef)

    useImperativeHandle(ref, () => ({
      getNode: () => elementRef.current,
    }))

    const { isCollectionGroup } = row.settings
    const showRowDetails = !isCollectionGroup
    const groupType = isCollectionGroup ? 'customGroup' : 'collection'

    const getPubDate = pubDate => {
      const { date, dateRange, dateType } = pubDate
      let dateOfPublication = '-'

      if (dateType === 'pub') {
        dateOfPublication = `${date.month ? date.month : ''}${
          date.month ? '/' : ''
        }${date.day ? date.day : ''}${date.day ? '/' : ''}${date.year}`
      } else {
        const startMonth = !isEmpty(dateRange.startMonth)
          ? dateRange.startMonth
          : ''

        const startYear = !isEmpty(dateRange.startYear)
          ? dateRange.startYear
          : ''

        const endMonth = !isEmpty(dateRange.endMonth) ? dateRange.endMonth : ''

        const endYear = !isEmpty(dateRange.endYear) ? dateRange.endYear : ''
        if (startMonth || startYear || endMonth || endYear)
          dateOfPublication = `${startMonth || null}${startMonth && '/'}
       ${startYear}${startYear && endYear && '-'}${endMonth || ''}${
            endMonth && '/'
          }${endYear}`
      }

      return dateOfPublication
    }

    const removeSpaces = str => {
      if (!str) str = ''
      return str.replace(/\s/g, '')
    }

    const hasOpenIssues =
      row?.bookComponents?.length > 0 &&
      row?.bookComponents[0]?.issues?.length > 0 &&
      row?.bookComponents[0]?.issues.filter(issue => issue.status === 'open')
        .length > 0

    const contentType = [
      {
        key: 'publishedPDF',
        value: 'Published PDF',
      },
      {
        key: 'authorManuscript',
        value: 'Author Manuscript',
      },
      {
        key: 'prepublicationDraft',
        value: 'Prepublication Draft',
      },
      {
        key: 'finalFullText',
        value: 'Final full-Text',
      },
    ]

    const getContentType = value => {
      return contentType.find(props => props.key === value)
    }

    return (
      <Wrapper
        data-type={groupType}
        hide={isDragging}
        index={index}
        ref={elementRef}
      >
        <BookComponentStyled
          checked={isChecked}
          // marginChildren={marginChildren}
        >
          {isCollectionGroup && (
            <Row
              style={{
                background: isOver && isCollectionGroup ? '#efeaea8a' : 'none',
              }}
            >
              <Flex>
                {isCollectionGroup && (
                  <Icon color={th('colorText')} onClick={() => setCollapsed()}>
                    {collapsed ? 'chevron-right' : 'chevron-down'}
                  </Icon>
                )}

                {canDrag && !showRowDetails && (
                  <MoveIcon ref={dragHandlerRef} />
                )}
              </Flex>
              <ColumnTitle>
                <DisplayInlineEditor
                  color={
                    isCollectionGroup && !collapsed
                      ? 'colorPrimary'
                      : 'colorText'
                  }
                  content={row.title}
                />
              </ColumnTitle>
            </Row>
          )}

          {!isCollectionGroup && (
            <Row>
              <Column>
                <CenterSpan>
                  <Checkbox
                    checked={isChecked}
                    data-test-id={`checkbox-${removeSpaces(row.title)}`}
                    disabled={disableCheck}
                    name="checkbox"
                    onClick={e => {
                      if (isChecked) {
                        unCheck(row)
                      } else {
                        check(row)
                      }

                      isChecked = !e.target.checked
                    }}
                  />
                </CenterSpan>
              </Column>

              <ColumnTitle
                data-test-id="chapter-title"
                onClick={() => onRowClick(row)}
                type="collection"
              >
                <Flex>
                  <SvgIcon
                    name={
                      row.chapterIndependently ||
                      row.settings.chapterIndependently
                        ? 'bookWithChapters'
                        : 'book'
                    }
                  />
                </Flex>
                {orderSetting === 'volume' && (
                  <Volume>{row.metadata.volume}</Volume>
                )}

                <Title>
                  <DisplayInlineEditor content={row.title} />
                  {row.fundedContentType && (
                    <Version>
                      {getContentType(row.fundedContentType).value} V
                      {row.version}
                    </Version>
                  )}
                  {/* {row.subTitle.map((subTitle, index) => (
                    <Version>{subTitle}</Version>
                  ))} */}
                </Title>
              </ColumnTitle>
              <Organiation> {row.organisation?.name}</Organiation>
              {orderSetting === 'date' && (
                <ColumnDates onClick={() => onRowClick(row)}>
                  <Label>
                    <span>Publication Date:</span>
                    {getPubDate(row.metadata.pubDate)}
                  </Label>
                </ColumnDates>
              )}

              <ColumnDates onClick={() => onRowClick(row)}>
                <Label>
                  <span>Last Updated:</span>
                  {moment(row.updated).fromNow()}
                </Label>
              </ColumnDates>

              <ColumnDates onClick={() => onRowClick(row)}>
                <Label>
                  <span>Last Published:</span>
                  {publishedDate(row)}
                </Label>
              </ColumnDates>
              <ColumnDates onClick={() => onRowClick(row)}>
                <Status status={row.status} />
              </ColumnDates>
              <ColumnDates onClick={() => onRowClick(row)}>
                {hasOpenIssues ? <Status status="vendor-issues" /> : ''}
              </ColumnDates>
              <ColumnLabel>
                <TOCLabel missing={showTOCLabel(row)} />
              </ColumnLabel>
            </Row>
          )}
        </BookComponentStyled>
        {!collapsed ? children : null}
      </Wrapper>
    )
  },
)

const cardSource = {
  beginDrag(props, monitor, component) {
    return {
      index: props.index,
      listId: props.listId,
      row: cloneDeep(props.row),
      sorceParentType: component.getNode().parentNode?.dataset?.type,
      sourceType: component.getNode().dataset?.type,
    }
  },
  canDrag(props, monitor) {
    return props.canDrag
  },
}

const cardTarget = {
  drop(props, monitor, component) {
    if (!monitor.didDrop()) {
      props.props.updateOrder(monitor.getItem())
    }
  },
  async hover(props, monitor, component) {
    try {
      const hoverIndex = props.index

      if (props.row.id !== monitor.getItem().row.id) {
        // item.row.partId = sourceChanged.row.parentid
        // Note: we're mutating the monitor item here!
        // Generally it's better to avoid mutations,
        // but it's good here for the sake of performance
        // to avoid expensive index searches.
        monitor.index = hoverIndex // sourceChanged.index
        monitor.getItem().index = hoverIndex // sourceChanged.index
      }

      return
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error(e)
    }
  },
}

export default DropTarget('COLLECTION', cardTarget, (connect, monitor) => ({
  connectDropTarget: connect.dropTarget(),
  isOver: monitor.isOver({ shallow: false }),
  isOverCurrent: monitor.isOver({ shallow: false }),
}))(
  DragSource('COLLECTION', cardSource, (connect, monitor) => ({
    connectDragPreview: connect.dragPreview(),
    connectDragSource: connect.dragSource(),
    isDragging: monitor.isDragging(),
    borderTop: monitor.borderTop,
    borderBottom: monitor.borderBottom,
  }))(RowElement),
)
