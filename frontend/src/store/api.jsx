// src/store/api.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import { API_URL } from "../utils/const";

export const api = createApi({
    reducerPath: "eventApi",
    baseQuery: fetchBaseQuery({ baseUrl: `${API_URL}` }),
    endpoints: (builder) => ({
        getEvents: builder.query({
            query: ({ start, end }) => `/legacy/events/?start=${start}&end=${end}&include_deleted=false`,
        }),
        getEventTypes: builder.query({
            query: () => `/events/types`,
        }),
        getTeams: builder.query({
            query: () => `/teams`,
        })
    }),
});

export const { useGetEventsQuery, useGetEventTypesQuery, useGetTeamsQuery } = api;
