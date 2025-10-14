// src/store/store.ts
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { api } from "./api";
import tokenReducer from "../components/token/tokenSlice";
import authReducer from "../components/nick/authSlice";
import eventReducer from "../components/event/eventSlice";
import usersOnlineReducer from "../components/users/usersOnlineSlice";
import heartbeatsReducer from "../components/general-info/heartbeatsSlice";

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
        general: generalReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(api.middleware),
});
