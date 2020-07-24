import React, { Component, Fragment } from 'react'
import styled from 'styled-components'

import { Button as UiButton } from '@pubsweet/ui'

const Button = styled(UiButton)`
  min-width: 40px;
  padding: 0;
  margin: 0;
  height: 40px;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  flex-grow: 0;
`

const Ul = styled.ul`
  display: flex;
  padding-left: 0;
  list-style: none;
  background: #fff;
  margin-left: 8px;

  > li.page-item.active button.page-link {
    background-color: #e7e7e7 !important;
    /* border-color: #e7e7e7 !important; */
    text-decoration: none;
    font-weight: bold;
  }
  button.page-link {
    width: 24px;
    height: 35px;
    text-align: center;
    box-shadow: none !important;
    text-decoration: none;
    border: 2px solid #d4d4d4;
    color: #686868 !important;
    margin-right: -1px;
  }
  button.page-link:hover {
    background-color: #e7e7e7;
  }
`

const LEFT_PAGE = 'LEFT'
const RIGHT_PAGE = 'RIGHT'

const range = (from, to, step = 1) => {
  let i = from
  const rng = []

  while (i <= to) {
    rng.push(i)
    i += step
  }

  return rng
}

class VersionPagination extends Component {
  constructor(props) {
    super(props)

    const {
      totalRecords = null,
      pageLimit = 30,
      pageNeighbours = 0,
      currentPage = 1,
      // onPageClick,
    } = props

    this.pageLimit = typeof pageLimit === 'number' ? pageLimit : 30
    this.totalRecords = typeof totalRecords === 'number' ? totalRecords : 0

    this.pageNeighbours =
      typeof pageNeighbours === 'number'
        ? Math.max(0, Math.min(pageNeighbours, 2))
        : 0

    this.totalPages = Math.ceil(this.totalRecords / this.pageLimit)

    this.state = {
      currentPage,
      totalPages: this.totalPages,
      totalRecords: this.totalRecords,
    }
  }

  componentDidMount() {
    const currentPage =
      this.props.currentPage || Math.max(0, Math.min(1, this.totalPages))
    this.setState({ currentPage })
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.totalRecords !== this.props.totalRecords) {
      // Perform some operation
      this.setState({
        totalPages: Math.ceil(nextProps.totalRecords / this.pageLimit),
        totalRecords: nextProps.totalRecords,
      })
    }

    if (nextProps.currentPage !== this.props.currentPage) {
      console.log(nextProps.currentPage)
      // Perform some operation
      this.setState({
        currentPage: nextProps.currentPage,
      })
    }
  }

  gotoPage = page => {
    const { onPageChanged = f => f } = this.props

    const currentPage = Math.max(0, Math.min(page, this.state.totalPages))

    console.log(currentPage, 'gotoPage')
    const paginationData = {
      currentPage,
      pageLimit: this.pageLimit,
      totalPages: this.state.totalPages,
      totalRecords: this.state.totalRecords,
    }

    this.setState({ currentPage }, () => onPageChanged(paginationData))
  }

  handleClick = (page, evt) => {
    evt.preventDefault()
    this.gotoPage(page)
  }

  handleMoveLeft = evt => {
    evt.preventDefault()
    this.gotoPage(this.state.currentPage - this.pageNeighbours * 2 - 1)
  }

  handleMoveRight = evt => {
    evt.preventDefault()
    this.gotoPage(this.state.currentPage + this.pageNeighbours * 2 + 1)
  }

  fetchPageNumbers = () => {
    const {
      pageNeighbours,
      state: { currentPage, totalPages },
    } = this

    const totalNumbers = this.pageNeighbours * 2 + 3
    const totalBlocks = totalNumbers + 2

    if (totalPages > totalBlocks) {
      let pages = []

      const leftBound = currentPage - pageNeighbours
      const rightBound = currentPage + pageNeighbours
      const beforeLastPage = totalPages - 1

      const startPage = leftBound > 2 ? leftBound : 2
      const endPage = rightBound < beforeLastPage ? rightBound : beforeLastPage

      pages = range(startPage, endPage)

      const pagesCount = pages.length
      const singleSpillOffset = totalNumbers - pagesCount - 1

      const leftSpill = startPage > 2
      const rightSpill = endPage < beforeLastPage

      const leftSpillPage = LEFT_PAGE
      const rightSpillPage = RIGHT_PAGE

      if (leftSpill && !rightSpill) {
        const extraPages = range(startPage - singleSpillOffset, startPage - 1)
        pages = [leftSpillPage, ...extraPages, ...pages]
      } else if (!leftSpill && rightSpill) {
        const extraPages = range(endPage + 1, endPage + singleSpillOffset)
        pages = [...pages, ...extraPages, rightSpillPage]
      } else if (leftSpill && rightSpill) {
        pages = [leftSpillPage, ...pages, rightSpillPage]
      }

      return [1, ...pages, totalPages]
    }

    return range(1, totalPages)
  }

  render() {
    if (!this.state.totalRecords) return null

    // if (this.state.totalPages === 1) return null

    const { currentPage } = this.state
    const pages = this.fetchPageNumbers()
    console.log('pages', pages)
    return (
      <Fragment>
        <nav aria-label="Countries Pagination">
          <Ul className="pagination">
            {pages.map((page, index) => {
              if (page === LEFT_PAGE)
                return (
                  <li className="page-item" key={`pagination-${index}`}>
                    <Button
                      aria-label="Previous"
                      className="page-link"
                      href="#"
                      onClick={this.handleMoveLeft}
                    >
                      <span aria-hidden="true">&laquo;</span>
                      <span className="sr-only"> </span>
                    </Button>
                  </li>
                )

              if (page === RIGHT_PAGE)
                return (
                  <li className="page-item" key={`pagination-${index}`}>
                    <Button
                      aria-label="Next"
                      className="page-link"
                      href="#"
                      onClick={this.handleMoveRight}
                    >
                      <span aria-hidden="true">&raquo;</span>
                      <span className="sr-only" />
                    </Button>
                  </li>
                )

              return (
                <li
                  className={`page-item${
                    currentPage === page ? ' active' : ''
                  }`}
                  key={`pagination-${index}`}
                  title={`Version ${page}`}
                >
                  <Button
                    className="page-link"
                    href="#"
                    onClick={e => this.handleClick(page, e)}
                  >
                    {this.props.renderPage(page)}
                  </Button>
                </li>
              )
<<<<<<< HEAD

            return (
              <li
                className={`page-item${currentPage === page ? ' active' : ''}`}
                key={`pagination-${index}`}
                title={`Version ${page}`}
              >
                <Button
                  className="page-link"
                  href="#"
                  onClick={e => this.handleClick(page, e)}
                >
                  V{page}
                </Button>
              </li>
            )
          })}
        </Ul>
      </div>
    </>
  )
=======
            })}
          </Ul>
        </nav>
      </Fragment>
    )
  }
>>>>>>> improvement(client): book component version  pagination fix
}

export default VersionPagination
