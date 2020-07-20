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
    /* font-size: 1rem; */
    text-decoration: none;
    margin-right: 1px;
    border: 2px solid #e7e7e7;
    color: #686868 !important;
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

const VersionPagination = ({ maxVersion }) => {
  const pages = []
  for (let i = 1; i <= maxVersion; i++) {
    pages.push(i)
  }
  console.log('maxVersion', maxVersion)
  //   const gotoPage = page => {
  //     const { onPageChanged = f => f } = this.props
  //     const currentPage = page
  //     this.setState({ currentPage }, () => onPageChanged(paginationData))
  //   }
  const [currentPage, setCurrentPage] = useState(maxVersion)

  const handleClick = (page, evt) => {
    evt.preventDefault()
    console.log(page)
    setCurrentPage(page)
    //  gotoPage(page)
  }

  //   const { currentPage } = this.state

  return (
    <>
      <div>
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
                    <span className="sr-only">Previous</span>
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
                    <span className="sr-only">Next</span>
                  </Button>
                </li>
              )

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
}

export default VersionPagination
