import { useEffect, useState } from "react"
import { RootState, SAVE_APP_FLUX, Texts, useAppDispatch, useAppSelector } from "../Redux"
import { parseJwt, sendAppError } from "../Utils"
import { Loader } from "../Components"
import Confirms from "./Confirms"
import { isNull } from "lodash"

const Container = () => {
  const dispatch = useAppDispatch()
  const {
    allSuccess,
    generalLoader,
    uploadLoader,
    serviceFail
  } = useAppSelector((state: RootState) => state.app.appFluxContext)
  const [decodedToken, setDecodedToken] = useState<{id: string; sub:string; lender:string} | null>(null)
  const [loadingToken, setLoadingToken] = useState(generalLoader)

  const processMessage = () => {
    if (isNull(decodedToken)) return Texts.ERROR_TOKEN
    if (serviceFail) return Texts.SERVICE_FAIL
    if (allSuccess) return Texts.CONFIRM_SUCCESS
    
    return <>Te notificamos que el Otorgante <b>{decodedToken.sub}</b> <b>({decodedToken.lender})</b> esta solicitando su reactivación, por lo que requerimos nos compartas si cuenta con algún pendiente en tu área.</>
  }

  useEffect(() => {
    try {
      setLoadingToken(true)
      const urlParams = new URLSearchParams(window.location.search)
      
      if (urlParams.has('token')) {
        const valuesToken = parseJwt(urlParams.get('token')?.split('?')[0] as string)
        if (valuesToken.tokenId && valuesToken.razonSocial && valuesToken.numOtorgante) {
          setDecodedToken({
            id: valuesToken.tokenId,
            sub: valuesToken.razonSocial,
            lender: valuesToken.numOtorgante
          })
          dispatch(SAVE_APP_FLUX({
            userToken: urlParams.get('token')?.split('?')[0] as string,
            s3URL: `${window.location.origin}/archivosPV/`
          }))
        } else throw new Error(Texts.TOKEN_DATA_INCORRECT)
      } else throw new Error(Texts.TOKEN_ERROR_URL)
    } catch (error) {
      sendAppError(error)
      setDecodedToken(null)
    } finally {
      setLoadingToken(false)
      dispatch(SAVE_APP_FLUX({ generalLoader: false }))
    }
  }, [dispatch])

  if (generalLoader || loadingToken) return <Loader wrapperClass="generalLoader" width={180} height={180} />
  return (
    <main className='containerMainFluid'>
      <Confirms
        consultant={decodedToken?.lender ?? ''}
        message={processMessage()}
        uploadFile={uploadLoader}
        uuid={decodedToken?.id ?? ''}
      />
    </main>
  )
}

export default Container