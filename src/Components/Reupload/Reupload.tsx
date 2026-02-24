import { Button, Typography } from '..'
import './Reupload.css'

const Reupload = (props: any) => {
  const { files, handleConfirm, handleReupload } = props
  return (
    <section className='reupload'>
      {files.length === 1 ? (
        <>
          <Typography typo={`El archivo "${files[0].name}" no se pudo cargar correctamente.`} />
          <Typography typo={`¿Desea volver a intentar la carga?`} />
        </>
      ) : (
        <>
          <Typography typo={`Algunos archivos no se pudieron cargar correctamente:`} />
          <Typography typo={
            <ul>
              {files.map((file: any) => <li key={file.name}>{file.name}</li>)}
            </ul>
          }/>
          <Typography typo={`¿Desea volver a intentar la carga de estos archivos?`} />
        </>
      )}
      <div className='buttonSection'>
        <Button type='button' variant='primary' size='sm' onClick={handleReupload}>Volver a cargar</Button>
        <Button type='button' variant='outline-primary' size='sm' onClick={handleConfirm}>Omitir {files.length === 1 ? 'archivo' : 'archivos' }</Button>
      </div>
    </section>
  )
}

export default Reupload