import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/store/store';

interface ModalsState {
    superAdminPanel: boolean;
    adminPanel: boolean;
    eventTypesPanel: boolean;
    nickModal: boolean;
    messageModal: boolean;
    isDefaultMessage: boolean;
    eventModal: boolean;
    isNewEvent: boolean;
}

const initialState: ModalsState = {
    superAdminPanel: true,
    adminPanel: false,
    eventTypesPanel: false,
    nickModal: false,
    messageModal: false,
    isDefaultMessage: false,
    eventModal: false,
    isNewEvent: false,
}

export const modalsSlice = createSlice({
    name: 'modals',
    initialState,
    reducers: {
        showSuperAdminPanelReducer: (state, action: PayloadAction<boolean>) => {
            state.superAdminPanel = action.payload;
            return state;
        },
        showAdminPanelReducer: (state, action: PayloadAction<boolean>) => {
            state.adminPanel = action.payload;
            return state;
        },
        showEventTypesPanelReducer: (state, action: PayloadAction<boolean>) => {
            state.eventTypesPanel = action.payload;
            return state;
        },
        showNickModalReducer: (state, action: PayloadAction<boolean>) => {
            state.nickModal = action.payload;
            return state;
        },
        showMessageModalReducer: (state, action: PayloadAction<boolean>) => {
            state.messageModal = action.payload;
            return state;
        },
        setIsDefaultMessageReducer: (state, action: PayloadAction<boolean>) => {
            state.isDefaultMessage = action.payload;
            return state;
        },
        showEventModalReducer: (state, action: PayloadAction<boolean>) => {
            state.eventModal = action.payload;
            return state;
        },
        setIsNewEventReducer: (state, action: PayloadAction<boolean>) => {
            state.isNewEvent = action.payload;
            return state;
        },
    },
})

export const selectShowSuperAdminPanel = (state: RootState) => state.modals.superAdminPanel;
export const selectShowAdminPanel = (state: RootState) => state.modals.adminPanel;
export const selectShowEventTypesPanel = (state: RootState) => state.modals.eventTypesPanel;
export const selectShowNickModal = (state: RootState) => state.modals.nickModal;
export const selectShowMessageModal = (state: RootState) => state.modals.messageModal;
export const selectIsDefaultMessage = (state: RootState) => state.modals.isDefaultMessage;
export const selectShowEventModal = (state: RootState) => state.modals.eventModal;
export const selectIsNewEvent = (state: RootState) => state.modals.isNewEvent;

// Action creators are generated for each case reducer function
export const { showSuperAdminPanelReducer, showAdminPanelReducer, showEventTypesPanelReducer, showNickModalReducer, showMessageModalReducer, setIsDefaultMessageReducer, showEventModalReducer, setIsNewEventReducer } = modalsSlice.actions

export default modalsSlice.reducer
