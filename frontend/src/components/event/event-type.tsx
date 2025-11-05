/* ---------------------------------------- *
 * Team
 * ---------------------------------------- */
type TeamOrCommanderType = {
    id: number; commander?: never;
} | {
    id?: never; commander: string;
};

/* ---------------------------------------- *
 * EventType
 * ---------------------------------------- */
type EventEventType = {
    type?: string | null;
    type_id: number;
}

/* ---------------------------------------- *
 * Discord
 * ---------------------------------------- */
type DiscordMessageLinkType = {
    guild_id: string;
    channel_id: string;
    message_id: string;
} | {
    guild_id: null;
    channel_id: null;
    message_id: null;
} | {
    guild_id?: never;
    channel_id?: never;
    message_id?: never;
};

export type DiscordEventType = {
    discord_event_id: number | null;
    message_post: string | null;
    message_event: string | null;
} & DiscordMessageLinkType;

/* -------------------------------------------------------------------------------- *
 * Event
 * -------------------------------------------------------------------------------- */
export type EventType = {
    id: number;
    deleted: boolean;
    event_at: Date;
    event_to: Date | null;
    event: EventEventType;
    team: TeamOrCommanderType;

    created_eventEdit_id: number | null,
    last_modified_eventEdit_id: number | null,
    last_modified_eventEdit_id_nonuser: number | null,

    discord_event: DiscordEventType;
};

/* -------------------------------------------------------------------------------- *
 * Data structure for POST events
 * -------------------------------------------------------------------------------- */
type EventPostBaseType = {
    event_at: Date
    event_to: Date | null;
    type: string | null;
    type_id: number | null;
    message?: string;
} & TeamOrCommanderType;

// export type EventPostType = EventPostBaseType & TeamOrCommanderType;

/* -------------------------------------------------------------------------------- *
* Data structure for PATCH events
* -------------------------------------------------------------------------------- */
type EventPatchBaseType = {
    // event_at: Date
    // event_to: Date | null;
    // type: string | null;
    // type_id: number | null;
    // message?: string;
    // } & TeamOrCommanderType;
};

// export type EventPatchType = Partial<EventPostBaseType> & TeamOrCommanderType;

/* -------------------------------------------------------------------------------- *
 * Constant EventTypes for lookup of images/colors etc.
 * -------------------------------------------------------------------------------- */
export type EventTypesType = {
    id: number;
    name: string;
    name_short: string;
    color: string;
    image_url: string | null;
};
