import { createSlice, createSelector } from '@reduxjs/toolkit'

import { format } from "date-fns";

const initialState = {
    eventTypes: [],
}

export const eventTypesSlice = createSlice({
    name: 'eventTypes',
    initialState,
    reducers: {
        mergeEventTypes: (state, action) => {
            for (const event of action.payload) {
                const index = state.eventTypes.findIndex(e => e.id === event.id)
                if (index !== -1) {
                    state.eventTypes[index] = event
                } else {
                    state.eventTypes.push(event)
                }
            }
        },
        // addEventType: (state, action) => {
        //     state.eventTypes.push(action.payload)
        // },
        removeEventType: (state, action) => {
            state.eventTypes = state.eventTypes.filter(event => event.id !== action.payload.id)
        },
        // updateEventType: (state, action) => {
        //     const index = state.eventTypes.findIndex(event => event.id === action.payload.id)
        //     if (index !== -1) {
        //         state.eventTypes[index] = action.payload
        //     }
        // },
    },
})

const selectEventTypesState = (state) => state.eventTypes;
const selectEventTypesID = (state, id) => id;
const selectEventTypesName = (state, name) => name;

export const selectEventByID = createSelector(
    [selectEventTypesState, selectEventTypesID],
    (eventTypes, id) => {
        return eventTypes.find(event => event.id === id);
    }
);

export const selectEventByName = createSelector(
    [selectEventTypesState, selectEventTypesName],
    (eventTypes, name) => {
        return eventTypes.find(event => event.name === name);
    }
);

// Action creators are generated for each case reducer function
export const { mergeEventTypes, /*addEventType, */removeEventType, /*updateEventType, */ } = eventTypesSlice.actions

export default eventTypesSlice.reducer
