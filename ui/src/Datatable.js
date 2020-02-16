/* eslint-disable react/no-typos */
/* eslint-disable react/require-default-props */
/* eslint-disable no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable prefer-arrow-callback */
import React from 'react'
import PropTypes from 'prop-types'
import {
  InfiniteLoader,
  List,
  WindowScroller,
  AutoSizer,
} from 'react-virtualized'

const ITEM_WIDTH = 400
const ITEM_HEIGHT = 360

function generateIndexesForRow(rowIndex, maxItemsPerRow, itemsAmount) {
  const result = []
  const startIndex = rowIndex * maxItemsPerRow

  for (
    let i = startIndex;
    i < Math.min(startIndex + maxItemsPerRow, itemsAmount);
    i += 1
  ) {
    result.push(i)
  }

  return result
}

function getMaxItemsAmountPerRow(width) {
  return Math.max(Math.floor(width / ITEM_WIDTH), 1)
}

function getRowsAmount(width, itemsAmount, hasMore) {
  const maxItemsPerRow = getMaxItemsAmountPerRow(width)

  return Math.ceil(itemsAmount / maxItemsPerRow) + (hasMore ? 1 : 0)
}

const RowItem = React.memo(function RowItem({ movieId }) {
  return (
    <div item key={movieId}>
      <div id={movieId} />
    </div>
  )
})

class Datatable extends React.PureComponent {
  infiniteLoaderRef = React.createRef()

  loadMoreRows = () => {
    if (!this.props.isFetching) {
      this.props.fetchData()
    }
  }

  noRowsRenderer = () => (
    <div item>
      <div>No movies found</div>
    </div>
  )

  componentDidUpdate(prevProps) {
    if (
      !prevProps.reset &&
      this.props.reset &&
      this.infiniteLoaderRef.current
    ) {
      this.infiniteLoaderRef.current.resetLoadMoreRowsCache(true)
    }
  }

  render() {
    // const { classes } = this.props

    return (
      <section>
        <AutoSizer disableHeight>
          {({ width }) => {
            const { movies, hasMore } = this.props
            const rowCount = getRowsAmount(width, movies.length, hasMore)

            return (
              <InfiniteLoader
                ref={this.infiniteLoaderRef}
                rowCount={rowCount}
                isRowLoaded={({ index }) => {
                  const { hasMore, movies } = this.props
                  const maxItemsPerRow = getMaxItemsAmountPerRow(width)
                  const allItemsLoaded =
                    generateIndexesForRow(index, maxItemsPerRow, movies.length)
                      .length > 0

                  return !hasMore || allItemsLoaded
                }}
                loadMoreRows={this.loadMoreRows}
              >
                {({ onRowsRendered, registerChild }) => (
                  <WindowScroller>
                    {({ height, scrollTop }) => (
                      <List
                        autoHeight
                        ref={registerChild}
                        height={height}
                        scrollTop={scrollTop}
                        width={width}
                        rowCount={rowCount}
                        rowHeight={ITEM_HEIGHT}
                        onRowsRendered={onRowsRendered}
                        rowRenderer={({ index, style, key }) => {
                          const { movies } = this.props
                          const maxItemsPerRow = getMaxItemsAmountPerRow(width)
                          const moviesIds = generateIndexesForRow(
                            index,
                            maxItemsPerRow,
                            movies.length,
                          ).map(movieIndex => movies[movieIndex])

                          return (
                            <div style={style} key={key}>
                              {moviesIds.map(movieId => (
                                <RowItem key={movieId} movieId={movieId} />
                              ))}
                            </div>
                          )
                        }}
                        noRowsRenderer={this.noRowsRenderer}
                      />
                    )}
                  </WindowScroller>
                )}
              </InfiniteLoader>
            )
          }}
        </AutoSizer>
      </section>
    )
  }
}

Datatable.defaultProps = {
  movies: [],
  isFetching: false,
  hasMore: false,
  reset: false,
  fetchData: param => [
    { key: 1, name: 'test' },
    { key: 2, name: 'test 2' },
  ],
}

Datatable.propTypes = {
  movies: PropTypes.arrayOf(PropTypes.number.isRequired),
  fetchData: PropTypes.func,
  hasMore: PropTypes.bool,
  isFetching: PropTypes.bool,
  reset: PropTypes.bool,
}

export default Datatable
