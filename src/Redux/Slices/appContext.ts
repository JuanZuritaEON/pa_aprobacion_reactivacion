import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  appFluxContext: {
    activeFileUpload: '',
    allSuccess: false,
    generalLoader: false,
    serviceFail: false,
    uploadLoader: false,
    userToken: '',
    s3URL: ''
  },
  errors: [{
    url: '',
    code: 0,
    message: '',
    active: false,
  }]
};

export const appContextSlice = createSlice({
  name: 'App Context State',
  initialState,
  reducers: {
    SAVE_APP_FLUX: (state, action) => {
      return {
        ...state,
        appFluxContext: {
          ...state.appFluxContext,
          ...action.payload
        }
      }
    },
    SAVE_ERRORS: (state, action) => {
      return {
        ...state,
        errors: action.payload
      }
    }
  }
})

export const { 
  SAVE_APP_FLUX,
  SAVE_ERRORS
} = appContextSlice.actions;
export default appContextSlice.reducer;