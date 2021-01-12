/* eslint-disable react/prop-types */

import React, { useRef, useContext, useEffect } from 'react'
import { Button } from '@pubsweet/ui'
import { th } from '@pubsweet/ui-toolkit'
import styled from 'styled-components'
import { useQuery, useMutation } from '@apollo/client'
import query from '../graphql'
import { FormOrganisation } from './Form'
// import { Delete } from './Modals'
import useMenu from '../../../common/useMenu'
import ConstantsContext from '../../../../app/constantsContext'
import { ActionBar, ButtonGroup, Notification } from '../../../components'

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;

  > form {
    flex-grow: 1;
  }
`

const Title = styled.div`
  color: ${th('colorWhite')};
  font-weight: 600;
`

const SettingsOrganisation = ({ organisationId }) => {
  // eslint-disable-next-line no-restricted-globals
  location.hash = 'settings'
  // eslint-disable-next-line no-restricted-globals
  const modalRef = useRef(null)

  const [updateOrg, { error }] = useMutation(query.UPDATE_ORGANISATION)

  const { loading, data, refetch } = useQuery(query.GET_ORGANISATION, {
    notifyOnNetworkStatusChange: true,
    variables: { id: organisationId },
  })

  const { s } = useContext(ConstantsContext)

  const setPageMenu = useMenu()

  useEffect(() => {
    setPageMenu({
      payload: {
        page: [<Title key="title">{data?.getOrganisation?.name}</Title>],
        pushRightAfter: 2,
      },
      type: 'update',
    })
  }, [JSON.stringify(data)])

  if (loading) return <span>{s('utils.loading')}</span>

  return (
    <Wrapper>
      <FormOrganisation
        editForm
        formikFormRef={modalRef}
        values={data && data.getOrganisation}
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
                      id: organisationId,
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
                  refetch()
                }}
                outline
                size="small"
              >
                {s('form.cancel')}
              </Button>
            </div>
            {/* <div>
              <Delete selectedRow={organisationId} />
            </div> */}
          </ButtonGroup>
        }
      />
    </Wrapper>
  )
}

export default SettingsOrganisation
