// src/store/store.ts
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { api } from "./api";
import tokenReducer from "@/components/token/tokenSlice";
import authReducer from "@/components/nick/authSlice";
import eventReducer from "@/components/event/eventSlice";
import eventTypesReducer from "@/components/event/eventTypesSlice.tsx";
import usersOnlineReducer from "@/components/users/usersOnlineSlice";
import heartbeatsReducer from "@/components/general-info/heartbeatsSlice";

const generalReducer = combineReducers({
    users_online: usersOnlineReducer,
    heartbeats: heartbeatsReducer,
});

export const store = configureStore({
    reducer: {
        [api.reducerPath]: api.reducer,
        token: tokenReducer,
        auth: authReducer,
        events: eventReducer,
        eventTypes: eventTypesReducer,
        general: generalReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(api.middleware),
});

// Get the type of our store variable
export type AppStore = typeof store
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore['getState']>
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = AppStore['dispatch']
