// import React from 'react'
// import { Button } from '@pubsweet/ui'

// import { useModal } from '@pubsweet/ui/src/molecules/modal'
// import { Modal, ModalBody, ModalFooter, ModalHeader } from '../ui/components'

// // eslint-disable-next-line react/prop-types
// const HooksComponent = ({ hideModal }) => {
//   const customLogic = () => {
//     hideModal()
//   }

//   return (
//     <Modal role="dialog">
//       <ModalHeader hideModal={hideModal}>Title</ModalHeader>
//       <ModalBody>test</ModalBody>
//       <ModalFooter>
//         <Button onClick={customLogic} primary>
//           Save
//         </Button>
//       </ModalFooter>
//     </Modal>
//   )
// }

// export const NewOrg = () => {
//   const ctx = useModal({ component: HooksComponent })
//   return (
//     <Button
//       icon="plus"
//       onClick={e => {
//         ctx.showModal(e)
//       }}
//       primary
//     >
//       New Organization
//     </Button>
//   )
// }

// export default { component: Modal, title: 'Modal' }
import React from 'react'
import { Button } from '@pubsweet/ui'
import ModalComponent from '../ui/components/Modal/Modal'
import { ModalHeader, ModalBody, ModalFooter } from '../ui/components'

export const Base = args => {
  return (
    <ModalComponent {...args}>
      <ModalHeader {...args}>Modal Header</ModalHeader>
      <ModalBody {...args}>Modal Body</ModalBody>
      <ModalFooter {...args}>
        <Button>Close</Button>
      </ModalFooter>
    </ModalComponent>
  )
}

Base.args = {
  children: <div>One</div>,
  fullSize: true,
  isOpen: true,
  onClose: null,
  style: {},
  width: '90vw',
  hideModal: null,
  minimize: true,
  disableClose: false,
  type: 'modal',
}

export default { component: ModalComponent, title: 'Common/Modal Component' }
