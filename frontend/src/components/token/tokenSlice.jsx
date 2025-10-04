import { createSlice } from '@reduxjs/toolkit'

const initialState = crypto.randomUUID();

export const tokenSlice = createSlice({
    name: 'token',
    initialState,
})

export default tokenSlice.reducer
