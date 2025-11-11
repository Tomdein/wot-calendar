import { createSlice, createSelector } from '@reduxjs/toolkit'

const initialState = {
    "discord_bot": false,
    "scheduler_bot": false
}

export const heartbeatsSlice = createSlice({
    name: 'heartbeats',
    initialState,
    reducers: {
        setHeartbeats: (state, action) => {
            for (const heartbeat of action.payload) {
                console.log("Setting heartbeat:", heartbeat);
                state[heartbeat.name] = heartbeat.state
                return state;
            }
        },
        removeHeartbeat: (state, action) => {
            delete state[action.payload.name]
            return state;
        },
    },
})

// Action creators are generated for each case reducer function
export const { setHeartbeats, removeHeartbeat } = heartbeatsSlice.actions

export default heartbeatsSlice.reducer
