/* eslint-disable react/no-did-mount-set-state */
/* eslint-disable react/prop-types */
/* eslint-disable no-debugger */
/* eslint-disable react/no-array-index-key */
import React, { Component, Fragment } from 'react'
import styled from 'styled-components'

import { Button as UiButton } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'

const Button = styled(UiButton)`
  min-width: calc(${th('gridUnit')} * 5);
  padding: 0;
  margin: 0;
  height: calc(${th('gridUnit')} * 5);
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  flex-grow: 0;
  font-size: 12pt;
`

const Ul = styled.ul`
  display: flex;
  padding-left: 0;
  list-style: none;
  background: #fff;

  > li.page-item {
    margin: 0 calc(${th('gridUnit')} / 2);
  }

  > li.page-item.active button.page-link {
    background-color: ${th('colorPrimary')} !important;
    color: #ffffff !important;
    text-decoration: none;
    font-weight: bold;
  }
  button.page-link {
    width: 24px;
    height: 35px;
    text-align: center;
    box-shadow: none !important;
    text-decoration: none;
    border: 2px solid ${th('colorPrimary')};
    color: ${th('colorPrimary')} !important;
    /* margin-right: -1px; */
  }
  button.page-link:hover {
    background-color: #e7e7e7;
  }
  button.elipsis {
    border: none;
    color: ${th('colorPrimary')} !important;
    font-size: 16pt;
    /* margin-right: -1px; */
  }
  button.elipsis:hover {
    background-color: #ffffff;
    cursor: default;
  }
  button.navigation {
    width: auto;
    text-transform: none;
    padding: 0 calc(${th('gridUnit')} / 2);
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

class Pagination extends Component {
  constructor(props) {
    super(props)

    const {
      totalRecords = null,
      pageLimit = 30,
      pageNeighbours = 0,
      currentPage = 1,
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
      next: true,
      previous: false,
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

      if (nextProps.currentPage === 1) {
        this.setState({ previous: false })
        this.setState({ next: true })
      } else if (nextProps.currentPage === this.state.totalPages) {
        this.setState({ next: false })
        this.setState({ previous: true })
      } else {
        this.setState({ next: true, previous: true })
      }
      console.log('prev:', this.state.previous)
      console.log('next:', this.state.next)
    }
  }

  gotoPage = page => {
    const { onPageChanged = f => f } = this.props

    const currentPage = Math.max(0, Math.min(page, this.state.totalPages))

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
    if (this.state.previous) {
      this.gotoPage(this.state.currentPage - 1)
    }
  }

  handleMoveRight = evt => {
    evt.preventDefault()
    this.gotoPage(this.state.currentPage + 1)
  }

  fetchPageNumbers = () => {
    const {
      pageNeighbours,
      state: { currentPage, totalPages },
    } = this

    const totalNumbers = this.pageNeighbours * 2 + 3
    // total page numbers to be shown plus two additional blocks for the left
    // and right page indicators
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

    if (this.state.totalPages === 1 && !this.props.showFirstPage) return null

    const { currentPage } = this.state
    const pages = this.fetchPageNumbers()

    return (
      <Fragment>
        <nav aria-label="Countries Pagination">
          <Ul className="pagination">
            <li className="page-item" key="pagination-prev">
              <Button
                aria-label="Previous"
                className="page-link navigation"
                disabled={!this.state.previous}
                href="#"
                onClick={this.handleMoveLeft}
              >
                <span className="">Previous</span>
              </Button>
            </li>
            {pages.map((page, index) => {
              if (page === LEFT_PAGE)
                return (
                  <li className="page-item" key={`pagination-${index}`}>
                    <Button className="page-link elipsis" href="#">
                      <span aria-hidden="true">&#8230;</span>
                    </Button>
                  </li>
                )

              if (page === RIGHT_PAGE)
                return (
                  <li className="page-item" key={`pagination-${index}`}>
                    <Button className="page-link elipsis" href="#">
                      <span aria-hidden="true">&#8230;</span>
                    </Button>
                  </li>
                )

              return (
                <li
                  className={`page-item${
                    currentPage === page ? ' active' : ''
                  }`}
                  key={`pagination-${index}`}
                >
                  <Button
                    className="page-link"
                    href="#"
                    onClick={e => this.handleClick(page, e)}
                  >
                    {this.props.renderPage ? this.props.renderPage(page) : page}
                  </Button>
                </li>
              )
            })}
            <li className="page-item" key="pagination-next">
              <Button
                aria-label="Next"
                className="page-link navigation"
                disabled={!this.state.next}
                href="#"
                onClick={this.handleMoveRight}
              >
                <span className="sr-only">Next</span>
              </Button>
            </li>
          </Ul>
        </nav>
      </Fragment>
    )
  }
}

export default Pagination
