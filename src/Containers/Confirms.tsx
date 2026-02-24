import { useState } from 'react'
import { Alert, Button, CheckBox, DocViewer, FileUpload, Loader, Modal, Reupload, Typography } from '../Components'
import { ConfirmProps, ContentType, S3IDocumentGeneralType, S3Slice, SAVE_APP_FLUX, SAVE_ERRORS, standardFileExtensions, Texts, useAppDispatch } from '../Redux'
import { getFileType, sendAppError, sendToastMessage } from '../Utils'
import { Logo } from '../assets/images'
import { isNull } from 'lodash'
import './Confirms.css'

const Confirms = (props: ConfirmProps) => {
  const { consultant, message, uploadFile, uuid } = props
  const dispatch = useAppDispatch()
  const { s3UploadFile, confirmData } = S3Slice.endpoints
  const [modalActive, setModalActive] = useState(false)
  const [checkValue1, setCheckValue1] = useState(false)
  const [checkValue2, setCheckValue2] = useState(false)
  const [textAreaValue, setTextAreaValue] = useState('')
  const [multiFile, setMultiFile] = useState<File[] | null>(null)
  const [errorFile, setErrorFile] = useState<File[] | null>(null)
  const [fileLoading, setFileLoading] = useState(false)
  const [loader, setLoader] = useState(false)
  let fileError: File[] = []

  const handleChangeValue1 = () => {
    setCheckValue1(true)
    setCheckValue2(false)
    setTextAreaValue('')
    setMultiFile(null)
  }
  const handleChangeValue2 = () => {setCheckValue2(true); setCheckValue1(false)}

  const handleDeleteFile = (nameFile: string) => {
    if (!multiFile) return
    const filterFiles = multiFile.filter(file => file.name !== nameFile)
    setMultiFile(filterFiles.length ? filterFiles : null)
  }
  const showDocs = () => {
    if (isNull(multiFile)) return null
    const docs = multiFile.map(file => {
      return ({
        uri: window.URL.createObjectURL(file),
        fileName: file.name,
        fileType: ContentType[`${getFileType(file.type)}_TYPE` as keyof typeof ContentType],
        fileGeneralType: S3IDocumentGeneralType.FILE
      })
    })
    return <DocViewer documents={docs} loading={fileLoading} handleDelete={handleDeleteFile} />
  }

  const handleClean = () => {
    setTextAreaValue('')
    setMultiFile(null)
  }

  const handleConfirm = async () => {
    try {
      setLoader(true)
      fileError = []
      if (checkValue1) {
        const { isSuccess, isError, error } = await dispatch(confirmData.initiate({
          status: checkValue1 ? 'Aceptar' : 'Rechazar',
          text: textAreaValue
        }, { forceRefetch: true }))
        if (isSuccess) {
          sendToastMessage({ type: 'success', message: Texts.SUCCESS_UPLOAD, position: 'bottom-right', closeTimer: 4000 })
          dispatch(SAVE_APP_FLUX({ allSuccess: true, generalLoader: false }))
        }
        if (isError) dispatch(SAVE_ERRORS([error]))
      }
      if (!isNull(multiFile)) {
        dispatch(SAVE_APP_FLUX({ generalLoader: false, uploadLoader: true }))
        sendToastMessage({
          type: 'info',
          message: Texts.INIT_UPLOAD,
          closeTimer: 3500,
          position: 'bottom-right'
        })
        for (const file of multiFile) {
          const s3Promise = dispatch(s3UploadFile.initiate({
            numOtorgante: consultant,
            nombre: file.name,
            tokenId: uuid,
            file
          }, { forceRefetch: true }))
          const { isError } = await s3Promise
          if (isError) fileError = [...fileError, file]
        }
        if (fileError.length >= 1) setErrorFile(fileError)
        dispatch(SAVE_APP_FLUX({ uploadLoader: false }))
      }
      if (fileError.length === 0 && checkValue2) {
        const { isSuccess, isError, error } = await dispatch(confirmData.initiate({
          status: checkValue1 ? 'Aceptar' : 'Rechazar',
          text: textAreaValue
        }, { forceRefetch: true }))
        if (isSuccess) {
          sendToastMessage({ type: 'success', message: Texts.SUCCESS_UPLOAD, position: 'bottom-right', closeTimer: 4000 })
          dispatch(SAVE_APP_FLUX({ allSuccess: true, generalLoader: false }))
        }
        if (isError) dispatch(SAVE_ERRORS([error]))
      }
    } catch (error) {
      sendAppError(error)
      dispatch(SAVE_APP_FLUX({ allSuccess: false, serviceFail: true, generalLoader: false, uploadLoader: false }))
    } finally {
      setLoader(false)
    }
  }

  const prepareFiles = (files: File[]) => {
    try {
      setFileLoading(true)
      let fileList = [...files]
      if (multiFile?.length) fileList = [...multiFile, ...fileList]
      setMultiFile(fileList)
    } catch (error) {
      sendAppError(error)
    }
  }

  const reuploadFailedFiles = () => {
    setMultiFile(errorFile)
    handleConfirm()
  }

  const handleContinueConfirm = async () => {
    try {
      setLoader(true)
      setErrorFile(null)
      const { isSuccess, isError, error } = await dispatch(confirmData.initiate({
        status: checkValue1 ? 'Aceptar' : 'Rechazar',
        text: textAreaValue
      }, { forceRefetch: true }))
      if (isSuccess) {
        sendToastMessage({ type: 'success', message: Texts.SUCCESS_UPLOAD, position: 'bottom-right', closeTimer: 4000 })
        dispatch(SAVE_APP_FLUX({ allSuccess: true, generalLoader: false }))
      }
      if (isError) dispatch(SAVE_ERRORS([error]))
    } catch (error) {
      sendAppError(error)
      dispatch(SAVE_APP_FLUX({ allSuccess: false, serviceFail: true, generalLoader: false, uploadLoader: false }))
    } finally { setLoader(false) }
  }

  return (
    <>
      <section className='confirmsContent'>
        <img src={Logo} alt="CC Logo" className='logoStyle' />
        <Typography
          typo={message}
          size='lg'
          classNames='textCentered'
        />
        {(!isNull(errorFile) && !uploadFile) && <Reupload files={errorFile} handleReupload={reuploadFailedFiles} handleConfirm={handleContinueConfirm} />}
        {uploadFile ? <Alert className='customFileAlert' type='warning' text={Texts.ACTIVE_LOAD} /> : null}
        {loader ? <Loader wrapperClass="generalLoader" width={90} height={90} /> : null}
        { (typeof message !== 'string' && !loader && isNull(errorFile)) && <div className='pa_apr_form_Controls'>
          <Typography typo='Selecciona una opción' size='lg' />
          <CheckBox label="Aceptar" value={checkValue1} onChange={handleChangeValue1} />
          <CheckBox label="Rechazar" value={checkValue2} onChange={handleChangeValue2} />
          {checkValue2 && (
            <>
              <Typography typo='Comentarios*' size='lg' classNames='addMarginTop' />
              <textarea
                id='comentarios'
                title='Deja tus comentarios'
                name="comentarios"
                className='pa_apr_textarea'
                rows={4}
                cols={40}
                minLength={5}
                maxLength={250}
                required
                value={textAreaValue}
                onChange={(e) => {
                  const regex =  /[";/<>%&#!?=()[\]{}]/ 
                  if (!regex.test(e.target.value)) {
                    setTextAreaValue(e.target.value)
                  }
                }}
              />
              <Button type='button' className={`fileUploadSection ${isNull(multiFile) ? '' : 'filesLoaded'}`} onClick={() => setModalActive(true)}>
                {
                  isNull(multiFile) ? <Typography typo='Sube tus archivos' variant='italic' /> : 
                  <Typography typo={`Archivos cargados actualmente (${multiFile.length})`} variant='italic' classNames={`${isNull(multiFile) ? '' : 'loadConfirm'}`} />
                }
              </Button>
            </>
          )}
          <section className='buttonSection'>
            {checkValue2 && <Button type='button' variant='primary' size='sm' onClick={handleClean} >Limpiar datos</Button>}
            {(checkValue1 || checkValue2) && <Button
              type='button'
              variant='primary'
              size='sm'
              onClick={handleConfirm}
              disabled={checkValue2 && textAreaValue.length < 5}>Enviar</Button>}
          </section>
        </div>}
      </section>
      <Modal
        activeModal={{ active: modalActive, setActive: setModalActive }}
        title='Sube tus archivos'
        footerComponent={<footer className='footerModal'>
          <Button type='button' variant='outline-primary' onClick={() => setModalActive(false)}>Aceptar</Button>
        </footer>
      }>
        <FileUpload
          acceptedFiles={standardFileExtensions}
          id='fileUpload'
          label={'Elige tu archivo(s)'}
          onChange={prepareFiles}
          maxSize={3}
          isMultiple
        />
        {showDocs()}
      </Modal>
    </>
  )
}

export default Confirms