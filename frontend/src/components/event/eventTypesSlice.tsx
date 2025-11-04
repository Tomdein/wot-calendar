import { createSlice, createSelector } from '@reduxjs/toolkit'

import type { PayloadAction } from '@reduxjs/toolkit'

import type { RootState } from '@/store/store.tsx';
import type { EventTypesType } from '@/components/event/event-type.tsx';

const initialState: EventTypesType[] = [];
// const initialState: EventTypesType[] = [
//     {
//         "id": 0,
//         "name": "Unknown",
//         "color": "#FFFFFF",
//         "image_url": "emblem_195x195.png"
//     },
//     {
//         "id": 1,
//         "name": "Šarvátky (SH10)",
//         "color": "#FF00FF",
//         "image_url": "/bg-advances.png"
//     },
//     {
//         "id": 2,
//         "name": "Šarvátky (SH8)",
//         "color": "#FFFF00",
//         "image_url": "/bg-advances.png"
//     },
//     {
//         "id": 3,
//         "name": "Ofenzívy",
//         "color": "#00FFFF",
//         "image_url": "/bg-stronghold.jpg"
//     }
// ];

export const eventTypesSlice = createSlice({
    name: 'eventTypes',
    initialState,
    reducers: {
        mergeEventTypes: (state, action: PayloadAction<EventTypesType[]>) => {
            for (const event of action.payload) {
                const index = state.findIndex(e => e.id === event.id)
                if (index !== -1) {
                    state[index] = event
                } else {
                    state.push(event)
                }
            }
        },
        // addEventType: (state, action) => {
        //     state.push(action.payload)
        // },
        removeEventType: (state, action) => {
            state = state.filter(event => event.id !== action.payload.id)
        },
        // updateEventType: (state, action) => {
        //     const index = state.findIndex(event => event.id === action.payload.id)
        //     if (index !== -1) {
        //         state[index] = action.payload
        //     }
        // },
    },
})

const selectEventTypesState = (state: RootState) => state.eventTypes;
const selectEventTypesID = (_: RootState, id: number) => id;
const selectEventTypesName = (_: RootState, name: string) => name;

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
