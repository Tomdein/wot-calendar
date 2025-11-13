import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

type AuthState = {
    nick: string | null;
    isAdmin: boolean;
    isSuperAdmin: boolean;
}

const initialState: AuthState = {
    nick: localStorage.getItem("nick"),
    isAdmin: false,
    isSuperAdmin: false,
};

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setNickReducer: (state, action: PayloadAction<string | null>) => {
            state.nick = action.payload;
            return state;
        },
        setIsAdminReducer: (state, action: PayloadAction<boolean>) => {
            state.isAdmin = action.payload;
            return state;
        },
        setIsSuperAdminReducer: (state, action: PayloadAction<boolean>) => {
            state.isSuperAdmin = action.payload;
            return state;
        },
    },
})

export const selectNick = (state: { auth: AuthState }) => state.auth.nick;
export const selectIsAdmin = (state: { auth: AuthState }) => state.auth.isAdmin;
export const selectIsSuperAdmin = (state: { auth: AuthState }) => state.auth.isSuperAdmin;

export const { setNickReducer, setIsAdminReducer, setIsSuperAdminReducer } = authSlice.actions

export default authSlice.reducer
