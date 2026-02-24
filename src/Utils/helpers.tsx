import { isNil } from 'lodash';
import { toast } from 'react-toastify'

export const sendToastMessage = ({
  position = "top-right",
  message,
  type,
  theme = 'colored',
  hideProgressBar = true,
  closeButton = true,
  closeOnClick = true,
  closeTimer,
  progress,
  optionalComponent,
  icon,
}: {
  position?: 'top-right' | 'top-center' | 'top-left' | 'bottom-right' | 'bottom-center' | 'bottom-left';
  message?: string;
  type: 'error' | 'success' | 'warning' | 'info';
  theme?: 'colored' | 'light' | 'dark'
  hideProgressBar?: boolean
  closeButton?: boolean
  closeOnClick?: boolean
  closeTimer?: number;
  progress?: number;
  optionalComponent?: JSX.Element;
  icon?: JSX.Element
}) => {
  let responseMessage = optionalComponent ?? message
  return toast[type](responseMessage, {
    position,
    autoClose: closeTimer ?? false,
    hideProgressBar: hideProgressBar,
    closeButton: closeButton,
    closeOnClick: closeOnClick,
    pauseOnHover: false,
    draggable: false,
    progress,
    theme,
    icon
  })
}
export const sendAppError = (e: unknown) => {
  let error
  if (typeof e === "string") {
    error = e
  } else if (e instanceof Error) {
    error = e.message
  }
  return sendToastMessage({ type: 'error', message: error })
}
export const formatDate = (date = new Date()) => date.toISOString().split('T')[0];
export const formatNumber = new Intl.NumberFormat('en-US')
export const fileValidations = (
  file: File,
  maxSize: any,
  acceptedExtensions: string[],
) => {
  const sizeLimit = maxSize ? maxSize * 1024 : null
  const fileSize = file.size / 1024
  const nameSplit = file.name.split('.')
  const formattedName = nameSplit.length > 2 
  ? `${nameSplit.slice(0, nameSplit.length - 1).join('')}.${nameSplit.pop()}` : file.name
  const fileExt = formattedName.split('.')[1]
  let thereIsError = false
  if (!acceptedExtensions.includes(`.${fileExt}`)){
    sendAppError('Este formato de archivo no es aceptado.')
    thereIsError = true
  }
  if (sizeLimit && (fileSize >= sizeLimit)) {
    sendAppError('El archivo sobrepasa el tamaño permitido.')
    thereIsError = true
  }
  if (thereIsError) return
  return file
}
export const getFileType = (type: string) => {
  const fileType = type.split('/')[1]
  if (fileType.includes('.plain')) return 'TXT'
  if (fileType.includes('.excel')) return 'XLS'
  if (fileType.includes('.document')) return 'DOCX'
  if (fileType.includes('.presentation')) return 'PPTX'
  if (fileType.includes('.spreadsheetml')) return 'XLSX'

  return fileType.toUpperCase()
}
export type DownloadFile = (
  params: {
    fileName: string
    blob?: Blob
    url?: string
  }
) => void

export const downloadFile: DownloadFile = ({
  blob,
  fileName,
  url = null,
}) => {
  let href = url

  if (!isNil(blob)) href = URL.createObjectURL(blob)
  
  if (isNil(href)) return
  
  const link = document.createElement('a')

  link.href = href
  link.download = fileName

  document.body.appendChild(link)

  link.click()

  document.body.removeChild(link)

  URL.revokeObjectURL(href)
}
export const parseJwt = (token: string) => {
  const base64Url = token.split('.')[1]
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''))

  return JSON.parse(jsonPayload)
} 