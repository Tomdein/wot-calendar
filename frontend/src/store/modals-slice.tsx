import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface ModalsState {
    superAdminPanel: boolean;
    adminPanel: boolean;
    nickModal: boolean;
    messageModal: boolean;
    isDefaultMessageModal: boolean;
    eventModal: boolean;
    isNewEvent: boolean;
}

const initialState: ModalsState = {
    superAdminPanel: true,
    adminPanel: false,
    nickModal: false,
    messageModal: false,
    isDefaultMessageModal: false,
    eventModal: false,
    isNewEvent: false,
}

export const modalsSlice = createSlice({
    name: 'modals',
    initialState,
    reducers: {
        showSuperAdminPanelReducer: (state, action: PayloadAction<boolean>) => {
            state.superAdminPanel = action.payload;
        },
        showAdminPanelReducer: (state, action: PayloadAction<boolean>) => {
            state.adminPanel = action.payload;
        },
        showNickModalReducer: (state, action: PayloadAction<boolean>) => {
            state.nickModal = action.payload;
        },
        showMessageModalReducer: (state, action: PayloadAction<boolean>) => {
            state.messageModal = action.payload;
        },
        setIsDefaultMessageModal: (state, action: PayloadAction<boolean>) => {
            state.isDefaultMessageModal = action.payload;
        },
        showEventModalReducer: (state, action: PayloadAction<boolean>) => {
            state.eventModal = action.payload;
        },
        setIsNewEventReducer: (state, action: PayloadAction<boolean>) => {
            state.isNewEvent = action.payload;
        },
    },
})

// Action creators are generated for each case reducer function
export const { showSuperAdminPanelReducer, showAdminPanelReducer, showNickModalReducer, showMessageModalReducer, setIsDefaultMessageModal, showEventModalReducer, setIsNewEventReducer } = modalsSlice.actions

export default modalsSlice.reducer
