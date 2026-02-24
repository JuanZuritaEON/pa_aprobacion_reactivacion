import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'
import { RootState, S3UploadProps } from '..'
import { sendToastMessage } from '../../Utils'

const s3BaseQuery = fetchBaseQuery({ baseUrl: '' })

const dynamicS3BaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let resultBaseQuery
  const { app: { appFluxContext: {userToken, s3URL}}} = api.getState() as RootState
  const adjustedArgs = typeof args === 'string' ? args : {
    ...args,
    url: args.url.includes('https') ? args.url : s3URL + args.url,
    headers: args.url.includes('autorizar') ? {
      "Authorization": 'Bearer ' + userToken
    } : {
      "Content-Type": "application/json",
      "x-jwt-token": userToken ?? ''
    }
  }
  resultBaseQuery = s3BaseQuery(
    adjustedArgs,
    api,
    extraOptions
  )
  return resultBaseQuery
}

export const S3Slice = createApi({
  reducerPath: 's3Request',
  baseQuery: dynamicS3BaseQuery,
  endpoints: builder => ({
    s3UploadFile: builder.query<any, S3UploadProps>({
      query: ({ nombre, numOtorgante, tokenId }) => ({
        url: 'upload',
        body: { numOtorgante, nombre, tokenId },
        method: 'POST'
      }),
      transformResponse: async (response: {
        fields: {
          "Content-Type": string;
          key: string;
          AWSAccessKeyId: string;
          "x-amz-security-token": string;
          policy: string;
          signature: string;
        },
        url: string;
      }, meta, arg) => {
        if (!response) throw new Error('Ocurrió un error.')
        const { fields, url } = response
        const formData = new FormData();
        formData.append("Content-Type", fields["Content-Type"]);
        formData.append("key", fields.key);
        formData.append("AWSAccessKeyId", fields.AWSAccessKeyId);
        formData.append("x-amz-security-token", fields["x-amz-security-token"]);
        formData.append("policy", fields.policy)
        formData.append("signature", fields.signature)
        formData.append("file", arg.file)
        try {
          const response = await fetch(url, {
            body: formData,
            method: 'POST',
          })
          if (response.ok) {
            sendToastMessage({
                message: `El archivo "${arg.file.name}" se envió con éxito.`,
                type: 'success',
                closeTimer: 4500,
                position: 'bottom-right'
            })
          } else {
            throw new Error('Ocurrió un error al enviar el archivo.')
          }
        } catch (error: any) {
          throw error
        } 
      },
      transformErrorResponse: (error: any) => ({
        url: 'upload',
        code: error.status,
        message: error?.data?.error ?? error?.error,
        active: true,
      }),
    }),
    confirmData: builder.query<any, any>({
      query: ({ text, status }) => ({
        url: 'autorizar',
        body: { estatus: status, observaciones: text },
        method: 'POST'
      }),
      transformErrorResponse: (error: any) => ({
        url: 'autorizar',
        code: error.status,
        message: error?.data?.error ?? error?.error ?? error?.message,
        active: true,
      }),
    })
  })
})

export const {
  useS3UploadFileQuery,
  useConfirmDataQuery
} = S3Slice