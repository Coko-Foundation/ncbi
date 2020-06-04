import { store } from 'react-notifications-component'

export default ({ message, type = 'success', title }) => {
  const capitalize = s => {
    if (typeof s !== 'string') return ''
    return s.charAt(0).toUpperCase() + s.slice(1)
  }

  return store.addNotification({
    animationIn: ['animated', 'fadeIn'],
    animationOut: ['animated', 'fadeOut'],
    container: 'top-right',
    dismiss: {
      duration: 3000,
      showIcon: true,
    },
    message,
    title: title || capitalize(type),
    type,
  })
}
