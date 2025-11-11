import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface ModalsState {
    superAdminPanel: boolean;
    adminPanel: boolean;
    nickModal: boolean;
    messageModal: boolean;
    isDefaultMessage: boolean;
    eventModal: boolean;
    isNewEvent: boolean;
}

const initialState: ModalsState = {
    superAdminPanel: true,
    adminPanel: false,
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

// Action creators are generated for each case reducer function
export const { showSuperAdminPanelReducer, showAdminPanelReducer, showNickModalReducer, showMessageModalReducer, setIsDefaultMessageReducer, showEventModalReducer, setIsNewEventReducer } = modalsSlice.actions

export default modalsSlice.reducer
