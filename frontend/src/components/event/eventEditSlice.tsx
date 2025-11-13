import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit'


import type { EventType } from '@/components/event/event-type.tsx';
import type { RootState } from '@/store/store';
import { addDays } from 'date-fns/addDays';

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
            message: localStorage.getItem('event_default_message') || null,
            message_link: null,
            event_message: localStorage.getItem('event_default_event_message') || null,
            event_link: null,
        },

        created_eventEdit_id: null,
        last_modified_eventEdit_id: null,
        last_modified_eventEdit_id_nonuser: null,
    };
}

const initialState: EventEditStoreType = {
    ...(JSON.parse(localStorage.getItem("eventEdit") || "null") ?? generateDefaultEvent())
}

export const eventEditSlice = createSlice({
    name: 'eventEdit',
    initialState,
    reducers: {
        setEventEditReducer: (eventEdit, action: PayloadAction<EventEditStoreType>) => {
            eventEdit = action.payload;
            return eventEdit;
        },
        setEventEditDateReducer: (eventEdit, action: PayloadAction<{ event_at: string; event_to: string | null }>) => {
            const new_date_at = new Date(action.payload.event_at);
            const date_at = new Date(eventEdit.event_at);
            const date_to = eventEdit.event_to ? new Date(eventEdit.event_to) : null;
            new_date_at.setHours(date_at.getHours(), date_at.getMinutes(), 0, 0);

            var new_date_to = null;
            if (date_to && date_to < new_date_at) {
                new_date_to = addDays(date_to, new_date_at.getDate() - date_at.getDate());
            }

            eventEdit.event_at = new_date_at.toISOString();
            eventEdit.event_to = new_date_to ? new_date_to.toISOString() : null;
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

export const selectEditEventState = (state: RootState) => state.eventEdit;
export const selectEditEventDiscordMessage = (state: RootState) => state.eventEdit.discord.message;

export const selectEventEditWithDate = createSelector(
    selectEditEventState,
    (eventEdit) => ({ ...eventEdit, event_at: new Date(eventEdit.event_at), event_to: eventEdit.event_to ? new Date(eventEdit.event_to) : null })
);

export const setEventEditReducerWithDate = (event: EventType) => (dispatch: any) => {
    const date_at_string = event.event_at.toISOString();
    const date_to_string = event.event_to?.toISOString() ?? null;
    dispatch(eventEditSlice.actions.setEventEditReducer({ ...event, event_at: date_at_string, event_to: date_to_string }));
}

// Action creators are generated for each case reducer function
export const { setEventEditReducer, setEventEditDateReducer, useDefaultEventEditReducer, setEditEventMessageReducer } = eventEditSlice.actions

export default eventEditSlice.reducer
