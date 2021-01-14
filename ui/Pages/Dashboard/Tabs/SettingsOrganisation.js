/* eslint-disable react/prop-types */
import React, { useRef, useContext } from 'react'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'

import { useMutation } from '@apollo/client'
import query from '../graphql'
import { FormOrganisation } from '../Form'
import ConstantsContext from '../../../../app/constantsContext'
import { ActionBar, Notification, ButtonGroup } from '../../../components'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;

  > form {
    flex-grow: 1;
  }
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
      <FormOrganisation
        editForm
        formikFormRef={modalRef}
        values={organization}
      />
      <ActionBar
        leftComponent={
          <ButtonGroup>
            <div key="save">
              <Button
                data-test-id="save-edit-organisation"
                onClick={async () => {
                  const createdData = await modalRef.current.triggerSave()

                  if (createdData) {
                    const formData = {
                      id: organization.id,
                      ...createdData,
                    }

                    updateOrg({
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
                primary
                size="small"
              >
                {s('form.save')}
              </Button>
            </div>

            <div key="cancel">
              <Button
                color={th('colorPrimary')}
                data-test-id="cancel-edit-organisation"
                onClick={() => {
                  // refetch()
                }}
                outline
                size="small"
              >
                {s('form.cancel')}
              </Button>
            </div>
            {/*            
            <div>
              // <Delete selectedRow={organisationId} />
              //{' '}
            </div>
            , */}
          </ButtonGroup>
        }
      />
    </Wrapper>
  )
}

export default SettingsOrganisation
