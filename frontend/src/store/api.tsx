// src/store/api.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Types
import type { EventType, EventTypesType } from "@/components/event/event-type";
import type { TeamType } from "@/components/teams/team-type";
import type { UserType } from "@/components/users/user-type";

import { API_URL } from "../utils/const";

export const api = createApi({
    reducerPath: "eventApi",
    baseQuery: fetchBaseQuery({ baseUrl: `${API_URL}` }),
    endpoints: (builder) => ({
        getEvents: builder.query<EventType[], { start: String; end: String }>({
            query: ({ start, end }) => `/legacy/events/?start=${start}&end=${end}&include_deleted=false`,
        }),
        getEventTypes: builder.query<EventTypesType[], void>({
            query: () => `/events/types`,
        }),
        getTeams: builder.query<TeamType[], void>({
            query: () => `/teams`,
            transformResponse: (response: { data: TeamType[] }) => response.data
        }),
        getUsers: builder.query<UserType[], void>({
            query: () => `/users`,
            transformResponse: (response: { data: UserType[] }) => response.data
        }),
        getTeamMembers: builder.query<UserType[], { teamId: string }>({
            query: ({ teamId }) => `/teams/${teamId}/members`,
            transformResponse: (response: { data: UserType[] }) => response.data
        })
    }),
});

export const { useGetEventsQuery, useGetEventTypesQuery, useGetTeamsQuery, useGetUsersQuery, useGetTeamMembersQuery } = api;
