import { createSlice } from '@reduxjs/toolkit'


import type { EventPostType } from '@/components/event/event-type.tsx';

function generateDefaultEvent(): EventPostType {
    const dateEvening = new Date();
    dateEvening.setHours(19, 50, 0, 0);

    return {
        event_at: dateEvening,
        event_to: null,
        event: {
            type_id: 0,
        },
        teams: [{
            id: 0,
        }],
        message: localStorage.getItem('event_default_message') || '',
    };
}

const initialState = {
    eventEdit: generateDefaultEvent(),
}

export const eventEditSlice = createSlice({
    name: 'eventEdit',
    initialState,
    reducers: {
        setEvent: (state, action) => {
            state.eventEdit = action.payload;
        },
        setDefaultEvent: (state, _) => {
            state.eventEdit = generateDefaultEvent();
        },
    },
})

// Action creators are generated for each case reducer function
export const { setEvent, setDefaultEvent } = eventEditSlice.actions

export default eventEditSlice.reducer
