/* ---------------------------------------- *
 * Team
 * ---------------------------------------- */
export type TeamOrCommanderType = {
    id: number; commander?: null;
} | {
    id?: null; commander: string;
};

/* ---------------------------------------- *
 * EventType
 * ---------------------------------------- */
export type EventEventType = {
    type?: string | null;
    type_id: number;
}

/* ---------------------------------------- *
 * Discord
 * ---------------------------------------- */
export type DiscordMessageLinkType = {
    guild_id: string;
    channel_id: string;
    message_id: string;
} | {
    guild_id: null;
    channel_id: null;
    message_id: null;
};

export type DiscordEventLinkType = {
    guild_id: string | null;
    event_id: string | null;
    invite_link: string | null;
};

export type DiscordEventType = {
    message: string | null;
    message_link: DiscordMessageLinkType | null;
    event_message: string | null;
    event_link: DiscordEventLinkType | null;
};

/* -------------------------------------------------------------------------------- *
 * Event
 * -------------------------------------------------------------------------------- */
export type EventType = {
    id: number;
    deleted: boolean;
    event_at: Date;
    event_to: Date | null;
    event: EventEventType;
    teams: TeamOrCommanderType[];

    discord_event: DiscordEventType;

    created_eventEdit_id: number | null,
    last_modified_eventEdit_id: number | null,
    last_modified_eventEdit_id_nonuser: number | null,
};

/* -------------------------------------------------------------------------------- *
 * Data structure for POST events
 * -------------------------------------------------------------------------------- */
export type EventPostType = {
    event_at: Date
    event_to: Date | null;
    event: EventEventType;
    teams: TeamOrCommanderType[];
    message?: string;
};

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
