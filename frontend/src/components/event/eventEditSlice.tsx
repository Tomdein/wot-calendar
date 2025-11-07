import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit'


import type { EventPostType } from '@/components/event/event-type.tsx';
import type { RootState } from '@/store/store';

type EventPostStoreType = Omit<EventPostType, 'event_at' | 'event_to'> & {
    event_at: string;
    event_to: string | null;
}

function generateDefaultEvent(): EventPostStoreType {
    const dateEvening = new Date();
    dateEvening.setHours(19, 50, 0, 0);

    return {
        event_at: dateEvening.toISOString(),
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
    ...generateDefaultEvent()
}

export const eventEditSlice = createSlice({
    name: 'eventEdit',
    initialState,
    reducers: {
        setEvent: (eventEdit, action: PayloadAction<EventPostType>) => {
            const date_at_string = action.payload.event_at.toISOString();
            const date_to_string = action.payload.event_to?.toISOString() ?? null;
            eventEdit = { ...action.payload, event_at: date_at_string, event_to: date_to_string };
        },
        setDefaultEvent: (eventEdit, _) => {
            eventEdit = generateDefaultEvent();
        },
    },
})

const selectEventsState = (state: RootState) => state.eventEdit;

export const selectEventEdit = createSelector(
    selectEventsState,
    (eventEdit) => ({ ...eventEdit, event_at: new Date(eventEdit.event_at), event_to: eventEdit.event_to ? new Date(eventEdit.event_to) : null })
);

// Action creators are generated for each case reducer function
export const { setEvent, setDefaultEvent } = eventEditSlice.actions

export default eventEditSlice.reducer
