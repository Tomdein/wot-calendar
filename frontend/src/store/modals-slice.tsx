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
        showSuperAdminPanelReducer: (state, action: PayloadAction<boolean>) => {
            state.superAdminPanel = action.payload;
        },
        showAdminPanelReducer: (state, action: PayloadAction<boolean>) => {
            state.adminPanel = action.payload;
        },
        showNickModalReducer: (state, action: PayloadAction<boolean>) => {
            state.nickModal = action.payload;
        },
        showDefaultMessageModalReducer: (state, action: PayloadAction<boolean>) => {
            state.defaultMessageModal = action.payload;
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
export const { showSuperAdminPanelReducer, showAdminPanelReducer, showNickModalReducer, showDefaultMessageModalReducer, showEventModalReducer, setIsNewEventReducer } = modalsSlice.actions

export default modalsSlice.reducer
