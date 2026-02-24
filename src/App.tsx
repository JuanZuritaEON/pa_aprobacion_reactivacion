import { useEffect } from "react"
import { SAVE_ERRORS, Texts, useAppDispatch, useAppSelector } from "./Redux"
import { ToastContainer, toast } from "react-toastify"
import Container from "./Containers/Container"
import { GlobalMessage } from "./Components"
import 'react-toastify/dist/ReactToastify.css'

const App = () => {
  const { errors } = useAppSelector((state) => state.app)
  const dispatch = useAppDispatch()

  useEffect(() => {
    errors.forEach(({ active, code, message, url }) => {
      if (active) {
        const componentMessage = () => <GlobalMessage>
          {
            (code === 403 && url === 'autorizar') ? (
              <span>El token es inválido o ya fue utilizado.</span>
            ) : (
              <>
                <span>Error en servicio: "{url}"</span>
                <span>{Texts.ERROR_CODE}: "{code ?? '000'}"</span>
                <span>- {message} -</span>
              </>
            )
          }
        </GlobalMessage>
        toast.error(componentMessage, {
          position: "top-right",
          hideProgressBar: true,
          closeOnClick: true,
          pauseOnHover: false,
          draggable: false,
          progress: undefined,
          theme: "colored",
          autoClose: 10000,
        })
      }
    })
    if (errors.length > 1) dispatch(SAVE_ERRORS([{
      url: '',
      code: '',
      message: '',
      active: false,
    }]))
  }, [errors, dispatch])

  return (
    <>
      <ToastContainer style={{ width: 'fit-content' }} />
      <Container />
    </>
  )
}
export default App;
