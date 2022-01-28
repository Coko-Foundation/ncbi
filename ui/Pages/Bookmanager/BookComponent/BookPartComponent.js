/* eslint-disable react/prop-types */

import React, { useRef } from 'react'
import styled from 'styled-components'
import { grid } from '@pubsweet/ui-toolkit'

import { omit } from 'lodash'
import { useMutation } from '@apollo/client'

import { FormBookPart } from '../Book/Form'
import query from '../graphql'

import { ActionBar, ButtonGroup, Button } from '../../../components'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`

const FormWrapper = styled.div`
  display: flex;
  height: 100%;
  padding: ${grid(2)} ${grid(2)} 0 ${grid(2)};
`

const BookComponentPart = props => {
  const {
    // addBodyToParts,
    bookComponent,
    backPressed,
  } = props

  const modalRef = useRef(null)

  const [updateBookComponent, { loading }] = useMutation(
    query.UPDATE_BOOK_COMPONENT,
  )

  return (
    <Wrapper>
      <FormWrapper>
        <FormBookPart
          formikFormRef={modalRef}
          // showContent={addBodyToParts}
          showContent={false}
          values={bookComponent}
        />
      </FormWrapper>
      <ActionBar
        leftComponent={
          <ButtonGroup>
            <Button
              data-test-id="save-book-metadata"
              disabled={loading}
              onClick={async () => {
                const formData = await modalRef.current.triggerSave()

                formData.metadata.editor = formData.metadata?.editor?.map(
                  item => omit(item, ['__typename', 'id']),
                )

                if (formData) {
                  const input = {
                    id: bookComponent.id,
                    title: formData.name,
                    abstract: formData.content,
                    metadata: {
                      author: formData.metadata.editor,
                    },
                  }

                  await updateBookComponent({
                    variables: {
                      id: bookComponent.bookComponentVersionId,
                      input,
                    },
                  }).catch(res => {
                    console.error(res)

                    Notification({
                      message: 'Could not update',
                      type: 'danger',
                      title: 'Error',
                    })
                  })

                  backPressed()
                }
              }}
              status="primary"
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
            <Button
              data-test-id="cancel-book-metadata"
              onClick={backPressed}
              outlined
              status="primary"
            >
              {loading ? 'Close' : 'Cancel'}
            </Button>
          </ButtonGroup>
        }
        rightComponent={
          <Button
            icon="trash-2"
            iconPosition="end"
            onClick={() => {
              // TODO: delete functionality
            }}
            outlined
          >
            Delete part
          </Button>
        }
      />
    </Wrapper>
  )
}

export default BookComponentPart
