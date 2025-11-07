import { createSlice, createSelector } from '@reduxjs/toolkit'
import { is } from 'date-fns/locale';

const initialState = {
    nick: localStorage.getItem("nick"),
    isAdmin: false,
    isSuperAdmin: false,
};

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setNick: (state, action) => {
            state.nick = action.payload;
        },
        setIsAdmin: (state, action) => {
            state.isAdmin = action.payload;
        },
        setIsSuperAdmin: (state, action) => {
            state.isSuperAdmin = action.payload;
        },
    },
})

export const { setNick, setIsAdmin, setIsSuperAdmin } = authSlice.actions

export default authSlice.reducer
