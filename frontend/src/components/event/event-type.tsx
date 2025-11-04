type TeamOrCommanderType = {
    team: string; commander?: never;
} | {
    team?: never; commander: string;
};

export type EventPostBaseType = {
    event_at: Date
    event_to: Date | null;
    type: string | null;
    type_id: number | null;
    message?: string;
} & TeamOrCommanderType;

export type EventPostType = EventPostBaseType & TeamOrCommanderType;
export type EventUpdateType = Partial<EventPostBaseType> & TeamOrCommanderType;

type DiscordLinkType = {
    guild_id: string;
    channel_id: string;
    message_id: string;
};

export type EventType = {
    id: string;
    deleted: boolean;
    event_at: Date;
    event_to: Date | null;
    type?: string | null;
    type_id?: number | null;

    created_by: string;
    created_at: Date;
    last_modified_by?: string | null;
    last_modified_at?: Date | null;
} & TeamOrCommanderType & (DiscordLinkType | null);

export type EventTypesType = {
    id: number;
    name: string;
    color: string;
    image_url: string | null;
};
