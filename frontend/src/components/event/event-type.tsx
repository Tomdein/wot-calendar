import type { AuthType } from "../nick/auth-type";

/* ---------------------------------------- *
 * Team
 * ---------------------------------------- */
export type TeamOrCommanderType = {
    id: number; commander?: null;
} | {
    id?: null; commander: string;
};

/* ---------------------------------------- *
 * Discord
 * ---------------------------------------- */
export type DiscordMessageLinkType = {
    guild_id: string;
    channel_id: string;
    message_id: string;
    url: string;
};

export type DiscordEventLinkType = {
    guild_id: string;
    event_id: string;
    invite_link: string;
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
type EventTypeBase = {
    deleted: boolean;
    event_at: Date;
    event_to: Date | null;
    type_id: number;
    teams: TeamOrCommanderType[];
    discord: DiscordEventType;
};

export type EventType = {
    id: number;
    created_eventEdit_id: number | null,
    last_modified_eventEdit_id: number | null,
    last_modified_eventEdit_id_nonuser: number | null,
} & EventTypeBase;

/* -------------------------------------------------------------------------------- *
 * Data structure for POST endpoint
 * -------------------------------------------------------------------------------- */
export type EventPostType = {
    event_create: Partial<Omit<EventTypeBase, 'deleted'>>;
} & AuthType;

/* -------------------------------------------------------------------------------- *
* Data structure for PATCH endpoint
* -------------------------------------------------------------------------------- */
export type EventPatchType = {
    event_patch: Partial<EventTypeBase> & { id: number };
} & AuthType;

/* -------------------------------------------------------------------------------- *
* Data structure for DELETE endpoint
* -------------------------------------------------------------------------------- */
export type EventDeleteType = {
    event_delete: {
        id: number;
    }
} & AuthType;

/* -------------------------------------------------------------------------------- *
 * EventEdit
 * -------------------------------------------------------------------------------- */
export type EventEditType = {
    id: number;
    event_id: number;
    edited_at: Date;
    edited_by: number;
    changes: string;
};

/* -------------------------------------------------------------------------------- *
 * Constant EventTypes for lookup of images/colors etc.
 * -------------------------------------------------------------------------------- */
export type EventTypesType = {
    id: number;
    deleted: boolean;

    name: string;
    name_short: string;
    color: string;
    image_url: string | null;
};
