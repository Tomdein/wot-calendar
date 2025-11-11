import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit'


import type { EventType } from '@/components/event/event-type.tsx';
import type { RootState } from '@/store/store';

type EventEditStoreType = Omit<EventType, 'event_at' | 'event_to'> & {
    event_at: string;
    event_to: string | null;
}

function generateDefaultEvent(): EventEditStoreType {
    const dateEvening = new Date();
    dateEvening.setHours(19, 50, 0, 0);

    return {
        id: -1,
        deleted: false,

        event_at: dateEvening.toISOString(),
        event_to: null,
        type_id: 0,
        teams: [{
            id: 0,
        }],

        discord: {
            message: localStorage.getItem('event_default_message') || '',
            message_link: null,
            event_message: localStorage.getItem('event_default_event_message') || '',
            event_link: null,
        },

        created_eventEdit_id: null,
        last_modified_eventEdit_id: null,
        last_modified_eventEdit_id_nonuser: null,
    };
}

const initialState = {
    ...generateDefaultEvent()
}

export const eventEditSlice = createSlice({
    name: 'eventEdit',
    initialState,
    reducers: {
        setEventEditReducer: (eventEdit, action: PayloadAction<EventEditStoreType>) => {
            eventEdit = action.payload;
            return eventEdit;
        },
        useDefaultEventEditReducer: (eventEdit, _) => {
            eventEdit = generateDefaultEvent();
            return eventEdit;
        },
        setEditEventMessageReducer: (eventEdit, action: PayloadAction<string>) => {
            eventEdit.discord.message = action.payload;
            return eventEdit;
        }
    },
})

const selectEventsState = (state: RootState) => state.eventEdit;

export const selectEventEdit = createSelector(
    selectEventsState,
    (eventEdit) => ({ ...eventEdit, event_at: new Date(eventEdit.event_at), event_to: eventEdit.event_to ? new Date(eventEdit.event_to) : null })
);

export const setEventEditReducerWithDate = (event: EventType) => (dispatch: any) => {
    const date_at_string = event.event_at.toISOString();
    const date_to_string = event.event_to?.toISOString() ?? null;
    dispatch(eventEditSlice.actions.setEventEditReducer({ ...event, event_at: date_at_string, event_to: date_to_string }));
}

// Action creators are generated for each case reducer function
export const { setEventEditReducer, useDefaultEventEditReducer, setEditEventMessageReducer } = eventEditSlice.actions

export default eventEditSlice.reducer
