import { useEffect } from 'react'
import { useFormikContext } from 'formik'
import PropTypes from 'prop-types'

const ScrollToFieldError = props => {
  const { errors, scrollBehavior } = props

  const getFieldErrorNames = formikErrors => {
    const transformObjectToDotNotation = (obj, prefix = '', result = []) => {
      Object.keys(obj).forEach(key => {
        const value = obj[key]
        if (!value) return

        const nextKey = prefix ? `${prefix}.${key}` : key

        if (typeof value === 'object') {
          transformObjectToDotNotation(value, nextKey, result)
        } else {
          result.push(nextKey)
        }
      })

      return result
    }

    return transformObjectToDotNotation(formikErrors)
  }

  const { submitCount, isValid } = useFormikContext()

  useEffect(() => {
    if (isValid) return

    const fieldErrorNames = getFieldErrorNames(errors)
    if (fieldErrorNames.length <= 0) return

    const element = document.querySelector(`[name='${fieldErrorNames[0]}']`)

    if (!element) return

    // Scroll to first known error into view
    element.scrollIntoView(scrollBehavior)
  }, [submitCount])

  return null
}

ScrollToFieldError.propTypes = {
  /* eslint-disable-next-line react/forbid-prop-types */
  errors: PropTypes.object,
  /* eslint-disable-next-line react/forbid-prop-types */
  scrollBehavior: PropTypes.object,
}

ScrollToFieldError.defaultProps = {
  errors: [],
  scrollBehavior: null,
}

export default ScrollToFieldError
