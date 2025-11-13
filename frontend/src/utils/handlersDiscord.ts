import type { EventDeleteType, EventPatchType, EventPostType, EventType } from '@/components/event/event-type';

import { toastError } from '@/utils/toasts.tsx';

import { API_URL } from './const';


const handleCreateEvent = async (event: EventType, nick: string, sendMessageToDiscord: boolean) => {
    var payload: EventPostType = {
        auth: {
            nick: nick
        },
        event_create: {
            event_at: event.event_at,
            event_to: event.event_to,
            type_id: event.type_id,
            teams: event.teams,
            discord: event.discord,
        }
    };

    const resp = await fetch(`${API_URL}/legacy/events/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!resp.ok) {
        const err = await resp.json();
        toastError("Error creating event", err);
        return resp;
    }

    var newEvent = await resp.json();

    const varsMarkdown = { ...event, nick: nick };
    if (sendMessageToDiscord) {
        newEvent = await sendToDiscord(newEvent, nick, varsMarkdown);
    }

    return resp;
};

// Update event (PUT or PATCH request to your API)
const handleUpdateEvent = async (event: EventType, nick: string) => {
    if (!event) return;

    var payload: EventPatchType = {
        auth: {
            nick: nick
        },
        event_patch: {
            id: event.id,
            deleted: event.deleted,
            event_at: event.event_at,
            event_to: event.event_to,
            type_id: event.type_id,
            teams: event.teams,
            discord: event.discord,
        }
    };

    const resp = await fetch(`${API_URL}/legacy/events/${event.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!resp.ok) {
        const err = await resp.json();
        toastError("Error updating event", err);
        return resp;
    }

    return resp;
};

// Delete event with confirmation
const handleDeleteEvent = async (event: EventType, nick: string, needsConfirmation: boolean = true) => {
    if (!event) return null;

    if (needsConfirmation) {
        const confirmed = window.confirm("Opravdu chcete tuto událost smazat?");
        if (!confirmed) return null;
    }

    var payload: EventDeleteType = {
        auth: { nick: nick },
        event_delete: { id: event.id },
    };

    const resp = await fetch(`${API_URL}/legacy/events/${event.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!resp.ok) {
        const err = await resp.json();
        toastError("Error deleting event", err);
        return resp;
    }

    return resp;
};

async function sendToDiscord(event: EventType, nick: string, varsMarkdown: Record<string, any> = { "Empty": "This is a bug" }) {

    const { unified } = await import('unified');
    const remarkParse = (await import('remark-parse')).default;
    const remarkStringify = (await import('remark-stringify')).default;
    const remarkTemplates = (await import('@/utils/remarkTemplates')).remarkTemplates;

    const processor = unified()
        .use(remarkParse)
        .use(remarkTemplates, varsMarkdown)
        .use(remarkStringify);

    const processedMarkdown = await processor.process(event.discord?.message || "");
    const processedMarkdownString = processedMarkdown.toString();

    var editedEvent = structuredClone(event);
    editedEvent.discord.message = processedMarkdownString;

    await handleUpdateEvent(editedEvent, nick);

    const respDiscord = await fetch(`${API_URL}/legacy/events/${event.id}/post_to_discord?nick=${encodeURIComponent(nick)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nick: nick }),
    });
    if (!respDiscord.ok) {
        const err = await respDiscord.json();
        toastError("Error posting to Discord", err);
        return
    }

    return await respDiscord.json();
}

export { handleCreateEvent, handleUpdateEvent, handleDeleteEvent, sendToDiscord };
