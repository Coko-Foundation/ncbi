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
  FixedLoader,
  Spinner,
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
  const modalRef = useRef(null)

  const [updateOrg, { loading }] = useMutation(query.UPDATE_ORGANISATION)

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
              disabled={loading}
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
                    .then(() => {
                      Notification({
                        message: s('notifications.successUpdateOrg'),
                        type: 'success',
                      })
                    })
                    .catch(() => {
                      Notification({
                        message: s('notifications.errorUpdateOrg'),
                        type: 'danger',
                      })
                    })
                }
              }}
              status="primary"
            >
              {s('form.save')}
            </Button>

            <Button
              data-test-id="cancel-edit-organisation"
              disabled={loading}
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
      {loading && (
        <FixedLoader>
          <Spinner />
          Saving Settings
        </FixedLoader>
      )}
    </Wrapper>
  )
}

export default SettingsOrganisation
