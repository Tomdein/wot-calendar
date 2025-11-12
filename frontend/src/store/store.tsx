// src/store/store.ts
import { configureStore, combineReducers, isAnyOf, createListenerMiddleware } from "@reduxjs/toolkit";
import { api } from "./api.tsx";

import tokenReducer from "@/components/token/tokenSlice";
import authReducer from "@/components/nick/authSlice.tsx";
import eventEditReducer from "@/components/event/eventEditSlice.tsx";
import modalsSliceReducer from "@/store/modals-slice.tsx";
import usersOnlineReducer from "@/components/users/usersOnlineSlice";
import heartbeatsReducer from "@/components/general-info/heartbeatsSlice";

import { setEventEditReducer, setEventEditDateReducer, setEditEventMessageReducer } from "@/components/event/eventEditSlice.tsx";

// Create the middleware instance and methods
const listenerMiddleware = createListenerMiddleware()

listenerMiddleware.startListening({
    matcher: isAnyOf(setEventEditReducer, setEventEditDateReducer, setEditEventMessageReducer),
    effect: (_, listenerApi) => {
        localStorage.setItem("eventEdit", JSON.stringify((listenerApi.getState() as RootState).eventEdit));
    },
})

const generalReducer = combineReducers({
    users_online: usersOnlineReducer,
    heartbeats: heartbeatsReducer,
});

export const store = configureStore({
    reducer: {
        [api.reducerPath]: api.reducer,
        token: tokenReducer,
        auth: authReducer,
        eventEdit: eventEditReducer,
        modals: modalsSliceReducer,
        general: generalReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().prepend(listenerMiddleware.middleware).concat(api.middleware),
});

// Get the type of our store variable
export type AppStore = typeof store
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore['getState']>
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = AppStore['dispatch']
