/* eslint-disable react/prop-types */
import React, { useRef, useContext } from 'react'
import styled from 'styled-components'

import { useMutation } from '@apollo/client'
import { omit, cloneDeep } from 'lodash'
import query from '../graphql'
import { FormOrganisation } from '../Form'
import ConstantsContext from '../../../../app/constantsContext'
import {
  ActionBar,
  Notification,
  ButtonGroup,
  Button,
} from '../../../components'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;

  > form {
    flex-grow: 1;
  }
`

const ContentWraper = styled.div`
  padding: 8px;
`

const SettingsOrganisation = ({ organization }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'settings'
  // eslint-disable-next-line no-restricted-globals
  const modalRef = useRef(null)

  const [updateOrg, { error }] = useMutation(query.UPDATE_ORGANISATION)

  const { s } = useContext(ConstantsContext)

  if (!organization) return <span>{s('utils.loading')}</span>

  return (
    <Wrapper>
      <ContentWraper>
        <FormOrganisation
          editMode
          formikFormRef={modalRef}
          values={organization}
        />
      </ContentWraper>

      <ActionBar
        leftComponent={
          <ButtonGroup>
            <Button
              data-test-id="save-edit-organisation"
              onClick={async () => {
                const createdData = await modalRef.current.triggerSave()

                if (createdData) {
                  const formData = {
                    id: organization.id,
                    ...omit(createdData, ['abbreviation', 'publisherId']),
                  }

                  updateOrg({
                    update: (store, { data: { updateOrganisation } }) => {
                      const data = store.readQuery({
                        query: query.GET_ORGANISATION,
                        variables: {
                          id: organization.id,
                        },
                      })

                      const newData = cloneDeep(data)

                      newData.getOrganisation = {
                        ...data.getOrganisation,
                        updateOrganisation,
                      }

                      // // Write our data back to the cache.
                      store.writeQuery({
                        data: newData,
                        query: query.GET_ORGANISATION,
                        variables: {
                          id: organization.id,
                        },
                      })
                    },
                    variables: {
                      input: [formData],
                    },
                  })

                  const notification = {
                    message: error
                      ? s('notifications.errorUpdateOrg')
                      : s('notifications.successUpdateOrg'),
                    type: error ? 'danger' : 'success',
                  }

                  Notification(notification)
                }
              }}
              status="primary"
            >
              {s('form.save')}
            </Button>

            <Button
              data-test-id="cancel-edit-organisation"
              onClick={() => {
                // refetch()
              }}
              outlined
              status="primary"
            >
              {s('form.cancel')}
            </Button>
          </ButtonGroup>
        }
      />
    </Wrapper>
  )
}

export default SettingsOrganisation
