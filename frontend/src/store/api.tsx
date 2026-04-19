// src/store/api.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Types
import type { EventEditType, EventType, EventTypesType } from "@/components/event/event-type";
import type { TeamType } from "@/components/teams/team-type";
import type { UserType } from "@/components/users/user-type";

import { API_URL } from "../utils/const";

type GetEventTypeParams = { eventTypeID: number } & ({ includeDeleted: boolean, nick: string } | { includeDeleted?: never, nick?: never });

export const api = createApi({
    reducerPath: "eventApi",
    baseQuery: fetchBaseQuery({ baseUrl: `${API_URL}` }),
    endpoints: (builder) => ({
        getEvents: builder.query<EventType[], { start: String; end: String; include_deleted?: boolean }>({
            query: ({ start, end, include_deleted = false }) => `/events/?start=${start}&end=${end}&include_deleted=${include_deleted}`,
            transformResponse: (response: { data: EventType[] }) => response.data
        }),
        getEventType: builder.query<EventTypesType, GetEventTypeParams>({
            query: ({ eventTypeID, includeDeleted = false, nick = "" }) => `/events/event-types/${eventTypeID}?includeDeleted=${includeDeleted}&nick=${nick}`,
            transformResponse: (response: { data: EventTypesType }) => response.data
        }),
        getEventTypes: builder.query<EventTypesType[], { nick: string | null; includeDeleted: boolean } | undefined>({
            query: (params) => `/events/event-types?includeDeleted=${params?.includeDeleted ?? false}&nick=${params?.nick ?? ""}`,
            transformResponse: (response: { data: EventTypesType[] }) => response.data
        }),
        getEventEdit: builder.query<EventEditType, { id: number }>({
            query: ({ id }) => `/events/edits/${id}`,
            transformResponse: (response: { data: EventEditType }) => response.data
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

export const { useGetEventsQuery, useGetEventTypeQuery, useGetEventTypesQuery, useGetEventEditQuery, useGetTeamsQuery, useGetUsersQuery, useGetTeamMembersQuery } = api;
