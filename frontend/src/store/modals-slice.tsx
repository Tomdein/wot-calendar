import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface ModalsState {
    superAdminPanel: boolean;
    adminPanel: boolean;
    nickModal: boolean;
    defaultMessageModal: boolean;
    eventModal: boolean;
    isNewEvent: boolean;
}

const initialState: ModalsState = {
    superAdminPanel: true,
    adminPanel: false,
    nickModal: false,
    defaultMessageModal: false,
    eventModal: false,
    isNewEvent: false,
}

export const modalsSlice = createSlice({
    name: 'modals',
    initialState,
    reducers: {
        showSuperAdminPanel: (state, action: PayloadAction<boolean>) => {
            state.superAdminPanel = action.payload;
        },
        showAdminPanel: (state, action: PayloadAction<boolean>) => {
            state.adminPanel = action.payload;
        },
        showNickModal: (state, action: PayloadAction<boolean>) => {
            state.nickModal = action.payload;
        },
        showDefaultMessageModal: (state, action: PayloadAction<boolean>) => {
            state.defaultMessageModal = action.payload;
        },
        showEventModal: (state, action: PayloadAction<boolean>) => {
            state.eventModal = action.payload;
        },
        setIsNewEvent: (state, action: PayloadAction<boolean>) => {
            state.isNewEvent = action.payload;
        },
    },
})

// Action creators are generated for each case reducer function
export const { showSuperAdminPanel, showAdminPanel, showNickModal, showDefaultMessageModal, showEventModal, setIsNewEvent } = modalsSlice.actions

export default modalsSlice.reducer
