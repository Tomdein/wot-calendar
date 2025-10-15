import { createSlice, createSelector } from '@reduxjs/toolkit'

import { format } from "date-fns";

const initialState = {
    events: [],
}

export const eventsSlice = createSlice({
    name: 'events',
    initialState,
    reducers: {
        mergeEvents: (state, action) => {
            for (const event of action.payload) {
                const index = state.events.findIndex(e => e.id === event.id)
                if (index !== -1) {
                    state.events[index] = event
                } else {
                    state.events.push(event)
                }
            }
        },
        // addEvent: (state, action) => {
        //     state.events.push(action.payload)
        // },
        removeEvent: (state, action) => {
            state.events = state.events.filter(event => event.id !== action.payload.id)
        },
        // updateEvent: (state, action) => {
        //     const index = state.events.findIndex(event => event.id === action.payload.id)
        //     if (index !== -1) {
        //         state.events[index] = action.payload
        //     }
        // },
    },
})

const selectEventsState = (state) => state.events;
const selectEventsDate = (state, date) => date;

export const selectEventByDate = createSelector(
    [selectEventsState, selectEventsDate],
    (events, date) => {
        const key = format(date, "yyyy-MM-dd");
        return events.filter(event => format(event.event_at, "yyyy-MM-dd") === key);
    }
);

// Action creators are generated for each case reducer function
export const { mergeEvents, /*addEvent, */removeEvent, /*updateEvent */ } = eventsSlice.actions

export default eventsSlice.reducer
