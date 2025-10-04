import { createSlice } from '@reduxjs/toolkit'

const initialState = [];

export const usersOnlineSlice = createSlice({
    name: 'users_online',
    initialState,
    reducers: {
        setOnlineUsers: (state, action) => {
            return action.payload;
        },
    },
});

export const { setOnlineUsers } = usersOnlineSlice.actions;

export default usersOnlineSlice.reducer;
