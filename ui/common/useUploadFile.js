/* eslint-disable no-useless-escape */
/* eslint-disable no-param-reassign */
import { useDropzone } from 'react-dropzone'
import { useEffect, useReducer, createRef } from 'react'
import { useSubscription } from '@apollo/client'
import query from '../Pages/Bookmanager/graphql'

const validateFiles = (files, bookComponents = []) => {
  files.map(file => {
    const filename = file.name.replace(/\.[^/.]+$/, '')
    const regex = new RegExp('^[A-Za-z0-9-_\\.]+$')
    const regexnumeral = /^\d/
    const whitespaceregex = /\s/

    if (filename.length > 20) {
      file.errors.push(
        'The filename is too long. Filenames are limited to 19 characters',
      )
    }

    if (whitespaceregex.test(filename)) {
      file.errors.push('Filenames must not contain spaces')
      file.status = 'inValid'
      return file
    }

    if (!regex.test(filename)) {
      file.errors.push(
        'The filename includes unsupported characters. Filenames must only contain letters, numbers, hyphens, dashes, periods and underscores',
      )
    }

    if (regexnumeral.test(filename)) {
      // Return true
      file.errors.push('Filenames must not begin with a numeral')
    }

    if (bookComponents.filter(x => x === file.name).length) {
      file.errors.push('Duplicate upload. File is currently converting.')
    }

    if (file.errors.length > 0) {
      file.status = 'inValid'
    }

    return file
  })

  return files
}

const reducer = (state, action) => {
  switch (action.type) {
    case 'remove': {
      return {
        files: [
          ...state.files.filter(file => file.name !== action.payload.name),
        ],
      }
    }

    case 'removeConverted': {
      return {
        files: [
          ...(state?.files || []).filter(file => file.status !== 'converted'),
        ],
      }
    }

    case 'add': {
      const stateFiles = state.files || []

      const validatedFiles = validateFiles(
        action.payload.files,
        action.payload.bookComponents,
      )

      return {
        files: [...stateFiles, ...validatedFiles],
      }
    }

    case 'replace':
      return {
        files: [
          ...state?.files.map(file => {
            if (file.name === action.payload.name) {
              file = Object.assign(
                action.payload.files[0],
                { errors: [], progress: 0, status: 'readyToUpload' },
                { refItem: createRef(file.name) },
              )

              file = validateFiles([file])
            }

            return file
          }),
        ],
      }

    case 'update': {
      return {
        files: [
          ...(state?.files || []).map(file => {
            if (action.payload.name) {
              if (file.name === action.payload.name) {
                file = Object.assign(file, action.payload.update)
              }
            } else {
              file = Object.assign(file, action.payload.update)
            }

            return file
          }),
        ],
      }
    }

    case 'reset':
      return { files: [] }
    default:
      return state
  }
}

export default book => {
  const { acceptedFiles, getRootProps, getInputProps, open } = useDropzone()
  const { data } = useSubscription(query.UPLOAD_PROGRESS)

  let convertingBookComp = []

  if (book?.bookComponents) {
    convertingBookComp = book?.bookComponents.filter(
      x =>
        x.status === 'converting' || x.fileVersions[0]?.status === 'converting',
    )
  }

  convertingBookComp = convertingBookComp.map(x => x.metadata?.filename)

  const [state, dispatch] = useReducer(reducer, [])

  useEffect(() => {
    const filesArray = []

    acceptedFiles.forEach(file => {
      filesArray.push(
        Object.assign(
          file,
          { errors: [], progress: 0, status: 'readyToUpload' },
          { refItem: createRef(file.name) },
        ),
      )
    })

    if (filesArray.length > 0) {
      if (!getInputProps()?.ref.current.multiple) {
        dispatch({
          type: 'reset',
        })
      }

      dispatch({
        payload: {
          bookComponents: convertingBookComp,
          files: filesArray,
        },
        type: 'add',
      })
    }
  }, [acceptedFiles])

  useEffect(() => {
    if (data && data.uploadConvertFileProgress) {
      dispatch({
        payload: {
          name: data.uploadConvertFileProgress.file,
          update: {
            progress: data.uploadConvertFileProgress.percentage,
            status: data.uploadConvertFileProgress.status,
          },
        },
        type: 'update',
      })
    }
  }, [data])

  const currentFile =
    state?.files?.find(file => {
      if (!data) return false
      return file.name === data.uploadConvertFileProgress.file
    }) || {}

  return {
    currentFile,
    dispatch,
    fileList: state.files || [],
    getInputProps,
    getRootProps,
    isValid: state?.files?.every(file => file.status !== 'inValid'),
    open,
  }
}
