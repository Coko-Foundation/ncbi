/* eslint-disable react/prop-types */
import * as React from 'react'

export function ContentBox({ children }) {
  return <div>{children}</div>
}

export function ContentBoxHeader({ text, sourceLink, docsLink }) {
  const links = []

  if (sourceLink) {
    links.push(
      <a href={sourceLink} key="sourceLink">
        Source
      </a>,
    )
  }

  if (sourceLink && docsLink) {
    links.push(<span key="separator"> | </span>)
  }

  if (docsLink) {
    links.push(
      <a href={docsLink} key="docsLink">
        Docs
      </a>,
    )
  }

  return (
    <h1>
      {text}

      {links.length > 0 && <small>{links}</small>}
    </h1>
  )
}

export function ContentBoxParagraph({ children }) {
  return <div>{children}</div>
}
