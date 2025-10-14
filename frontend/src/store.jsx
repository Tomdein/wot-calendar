import { configureStore } from '@reduxjs/toolkit'
import eventsReducer from './store/eventSlice'

export const store = configureStore({
  reducer: {
    events: eventsReducer,
  },
})
