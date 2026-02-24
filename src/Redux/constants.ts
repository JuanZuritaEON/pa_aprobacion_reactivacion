export enum Texts {
  ACTIVE_LOAD = 'Carga de archivo en progreso, por favor espera.',
  CONFIRM_SUCCESS = '¡Gracias, recibimos tu respuesta!',
  ERROR_CODE = 'Código de error',
  ERROR_TOKEN = 'Hubo un error al obtener la información del Otorgante, por favor verifica el link de tu correo.',
  INIT_UPLOAD = 'Comenzó la carga de los archivos, por favor espere.',
  SERVICE_FAIL = 'Desafortunadamente ocurrió un error al cargar tus archivos y/o recibir tus datos, te pedimos vuelvas a consultar el link de tu correo para repetir el proceso.',
  SUCCESS_UPLOAD = 'Los datos se enviaron con éxito.',
  TOKEN_DATA_INCORRECT = 'La información del token es incorrecta.',
  TOKEN_ERROR_URL = 'Hubo un error al obtener el token de la URL.'
}
export const standardFileExtensions = ['.pdf', '.png', '.jpg']

export const modalComponentStyles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: '50',
    background: 'rgba(0, 0, 0, 0.5)'
  },
  content: {
    margin: '0',
    padding: '0',
    boxShadow: 'rgb(0 0 0 / 24%) 0 3px 8px',
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
    borderRadius: '.5rem',
    maxHeight: '99dvh',
    maxWidth: '99dvw',
    width: 'fit-content',
    height: 'auto',
  },
}