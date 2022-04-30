/* eslint-disable react/prop-types */
/* eslint-disable jsx-a11y/label-has-associated-control */
import React, { useEffect, useImperativeHandle, useState } from 'react'
import { ErrorText, Icon } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import { withFormik, Form, Field, ErrorMessage } from 'formik'
import { isEmpty } from 'lodash'
import styled from 'styled-components'
import { Users } from 'react-feather'
import { TextFieldComponent, Button, Link } from '../../../../../components'
import useUploadFile from '../../../../../common/useUploadFile'
import { getDownloadLink } from '../../../../../common/utils'

import { EditorComponent as Editor } from '../../../../../components/FormElements/FormikElements'

const Block = styled.div`
  display: block;
`

const AlignStart = styled.div`
  flex-basis: 100%;
  padding: calc(${th('gridUnit')} / 2) 0;
`

const AlignEnd = styled.div`
  align-self: flex-start;
  padding: calc(${th('gridUnit')} / 2) 0;
`

const Inline = styled.div`
  display: flex;
  flex-direction: row;
`

const FileWrapper = styled.div`
  display: flex;
`

const File = styled.span`
  padding-left: 8px;
  padding-right: 8px;
`

const EditorWrapper = styled.div`
  position: relative;
`

const Suggestions = styled.div`
  background-color: white;
  position: absolute;
  left: 24px;
  top: 8px;
  margin-top: 14px;
  min-width: 100px;
  z-index: 999;
`

const List = styled.ul`
  backgroundcolor: 'white';
  border: '1px solid rgba(0,0,0,0.15)';
  fontsize: 14;
  list-style: none;
  width: 100%;
  padding: 0;
  margin: 0;

  .mentions__suggestions__item {
    cursor: pointer;
    padding: 5px 15px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.15);
  }

  .mentions__suggestions__item--focused {
    background-color: #cee4e5;
  }

  /* .mentions__mention {
    position: relative;
    z-index: 1;
    color: blue;
    text-shadow: 1px 1px 1px white, 1px -1px 1px white, -1px 1px 1px white,
      -1px -1px 1px white;
    text-decoration: underline;
    pointer-events: none;
  } */
`

const Basic = ({
  submitForm,
  handleSubmit,
  errors,
  values,
  validateForm,
  formikFormRef,
  setFieldValue,
  readOnly,
}) => {
  const { dispatch, getInputProps, getRootProps, fileList } = useUploadFile({
    validationFn: files => {
      return files
    },
  })

  const [showUsers, setShowUsers] = useState(false)

  const [picker, setPicker] = useState({
    view: null,
    open: false,
    current: 0,
    range: null,
  })

  const usersList = [
    { username: 'admin', id: 1 },
    { username: 'editor', id: 1 },
  ]

  const NUM_SUGGESTIONS = usersList.length

  const setInfo = action => {
    console.log(action)
  }

  // show items
  function placeSuggestion() {
    console.log('picker', picker)
    setShowUsers(picker.open)
    // suggestion.style.display = picker.open ? 'block' : 'none'
  }

  const ActionKind = {
    open: 'open',
    close: 'close',
    filter: 'filter',
    up: 'ArrowUp',
    down: 'ArrowDown',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    enter: 'enter',
  }

  useEffect(() => {
    console.log(picker.open)

    setShowUsers(picker.open)
  }, [picker.open])

  const autocompleteReducer = action => {
    // picker.view = action.view
    setPicker({ ...picker, view: action.view })

    setInfo(action)
    console.info({ action })

    switch (action.kind) {
      case ActionKind.open:
        console.info('1')

        setPicker({
          ...picker,
          current: 0,
          open: true,
          range: action.range,
        })

        return true
      case ActionKind.close:
        console.info('2')

        setPicker({
          ...picker,
          open: false,
        })

        placeSuggestion()
        return true
      case ActionKind.up:
        setPicker({
          ...picker,
          current: (picker.current + 1 + NUM_SUGGESTIONS) % NUM_SUGGESTIONS,
        })

        placeSuggestion()
        return true
      case ActionKind.down:
        setPicker({
          ...picker,
          current: (picker.current + 1) % NUM_SUGGESTIONS,
        })

        placeSuggestion()
        return true

      case ActionKind.enter: {
        const tr = action.view.state.tr
          .deleteRange(action.range.from, action.range.to)
          .insertText(
            `You can define this ${
              action.type ? `${action.type?.name} ` : ''
            }action!`,
          )

        action.view.dispatch(tr)
        return true
      }

      default:
        return false
    }
  }

  const selectMention = item => {
    // if (!picker.view) return

    // closeAutocomplete(picker.view)

    console.log(picker.view, values.content)
    const str = values.content
    const index = values.content.lastIndexOf('@') + 1

    const newString = `${str.slice(0, index)}<span id='${item.id}'> ${
      item.username
    } </span>${str.slice(index)}`

    setFieldValue('content', newString)

    setPicker({
      ...picker,
      open: false,
    })
  }

  useImperativeHandle(formikFormRef, () => ({
    triggerSave: async () => {
      submitForm()
      const isValid = await validateForm()

      if (isEmpty(isValid)) {
        const val = {
          ...values,
          files: fileList.map(fileVersion => ({
            data: fileVersion,
          })),
        }

        fileList &&
          fileList.map(fileVersion =>
            dispatch({
              payload: {
                name: fileVersion.name,
              },
              type: 'remove',
            }),
          )

        return val
      }

      return false
    },
  }))

  console.log(values.content)
  return (
    <Form onSubmit={handleSubmit}>
      <Field
        component={TextFieldComponent}
        label="Title"
        name="title"
        readOnly={readOnly}
      />
      <Block>
        {/* <label htmlFor="content">Description</label>
        {MemorizedWaxDescription} */}
        <EditorWrapper>
          {showUsers && (
            <Suggestions>
              <List
                className="mentions__suggestions__list"
                role="listbox"
                // style="margin: 0px; padding: 0px; list-style-type: none;"
              >
                {usersList.map(item => (
                  <li
                    aria-selected="false"
                    className="mentions__suggestions__item mentions__suggestions__item--focused"
                    id="aeae9ce74b08e-0"
                    key={item.id}
                    onClick={() => selectMention(item)}
                    onKeyPress={() => selectMention(item)}
                    role="option"
                    // style="cursor: pointer;"
                  >
                    {item.username}
                  </li>
                ))}
              </List>
            </Suggestions>
          )}
          <Editor
            autocompleteReducer={autocompleteReducer}
            editorType="issues"
            field={{ name: 'content', value: values.content }}
            form={{ setFieldValue }}
            label="Description"
          />
        </EditorWrapper>
        <div>
          {values.files.map(fileVersion => (
            <File key={fileVersion.id}>
              <Link to={getDownloadLink(fileVersion.id)}>
                {fileVersion.name}
              </Link>
            </File>
          ))}
        </div>
        <Inline>
          <AlignStart>
            <ErrorMessage component={ErrorText} name="content" />
            <div>
              {fileList?.length > 0 &&
                fileList.map(fileVersion => (
                  <FileWrapper key={fileVersion.name}>
                    {fileVersion.name}
                    <Icon
                      color="red"
                      onClick={() => {
                        dispatch({
                          payload: {
                            name: fileVersion.name,
                          },
                          type: 'remove',
                        })
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      x
                    </Icon>
                  </FileWrapper>
                ))}
            </div>
          </AlignStart>
          <AlignEnd>
            {!values.id && (
              <span
                {...getRootProps({
                  className: 'dropzone',
                  accept:
                    '.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                  multiple: true,
                })}
              >
                <input {...getInputProps({ multiple: true })} type="file" />
                <Button icon="paperclip" outline />
              </span>
            )}
          </AlignEnd>
        </Inline>
      </Block>
    </Form>
  )
}

const FormIssue = withFormik({
  handleSubmit: (values, { setSubmitting }) => {
    setSubmitting(false)
  },
  mapPropsToValues: values => ({
    id: values.values.id || null,
    title: values.values.title || '',
    content: values.values.content || '',
    files: values.values.files || [],
  }),

  validate: values => {
    const errors = {}

    if (!values.title) {
      errors.title = 'Title is required'
    }

    if (!values.content) {
      errors.content = 'Description is required'
    }

    return errors
  },
})(Basic)

export default FormIssue
