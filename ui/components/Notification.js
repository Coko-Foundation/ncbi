import { store } from 'react-notifications-component'

export default ({ message, type = 'success', title, duration = 5000 }) => {
  const capitalize = s => {
    if (typeof s !== 'string') return ''
    return s.charAt(0).toUpperCase() + s.slice(1)
  }

  return store.addNotification({
    animationIn: ['animated', 'fadeIn'],
    animationOut: ['animated', 'fadeOut'],
    container: 'top-right',
    dismiss: {
      duration,
      showIcon: true,
    },
    message,
    title: title || capitalize(type),
    type,
  })
}
