import { useSelector } from 'react-redux';

import { API_URL } from './const';

export { handleCreateEvent, handleUpdateEvent, handleDeleteEvent, sendToDiscord };

const handleCreateEvent = async (event, nick, sendMessageToDiscord) => {
    var timezoneOffset = new Date().getTimezoneOffset() / 60;
    const sign = timezoneOffset < 0 ? '+' : timezoneOffset > 0 ? '-' : '';
    var payload = {
        auth: {
            nick: nick
        },
        event_create: {
            event_at: event.event_at,
            type: event.type,
            commander: event.commander,
        }
    };

    if (event.message) {
        payload.message = event.message;
    }

    const resp = await fetch(`${API_URL}/legacy/events/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!resp.ok) {
        const err = await resp.json();
        alertFastapiError(err, "Error creating event: ");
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
const handleUpdateEvent = async (event, nick) => {
    if (!event) return;

    var payload = {
        auth: {
            nick: nick
        },
        event_update: {
            event_at: event.event_at,
            type: event.type,
            type_id: event.type_id,
            commander: event.commander,
        }
    };

    if (event.message) {
        payload.event_update.message = event.message;
    }

    const resp = await fetch(`${API_URL}/legacy/events/${event.id}`, {
        method: "PUT", // or PATCH depending on your API
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!resp.ok) {
        const err = await resp.json();
        alertFastapiError(err, "Error updating event: ");
        return resp;
    }

    return resp;
};

// Delete event with confirmation
const handleDeleteEvent = async (event, nick, needsConfirmation = true) => {
    if (!event) return resp;

    if (needsConfirmation) {
        const confirmed = window.confirm("Opravdu chcete tuto událost smazat?");
        if (!confirmed) return resp;
    }

    var payload = {
        auth: {
            nick: nick
        }
    };

    const resp = await fetch(`${API_URL}/legacy/events/${event.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!resp.ok) {
        const err = await resp.json();
        alertFastapiError(err, "Error deleting event: ");
        return resp;
    }

    return resp;
};

async function sendToDiscord(event, nick, varsMarkdown) {

    const { unified } = await import('unified');
    const remarkParse = (await import('remark-parse')).default;
    const remarkStringify = (await import('remark-stringify')).default;
    const remarkTemplates = (await import('../utils/remarkTemplates')).remarkTemplates;

    const processor = unified()
        .use(remarkParse)
        .use(remarkTemplates, varsMarkdown)
        .use(remarkStringify);

    const processedMarkdown = await processor.process(event.message);
    const processedMarkdownString = processedMarkdown.toString();

    var editedEvent = structuredClone(event);
    editedEvent.message = processedMarkdownString;

    await handleUpdateEvent(editedEvent, nick);

    const respDiscord = await fetch(`${API_URL}/legacy/events/${event.id}/post_to_discord?nick=${encodeURIComponent(nick)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nick: nick }),
    });
    if (!respDiscord.ok) {
        const err = await respDiscord.json();
        alertFastapiError(err, "Error posting to Discord: ");
        return
    }

    return await respDiscord.json();
}

function alertFastapiError(err, info) {
    if (!err) {
        alert(info + "Unknown error occurred");
        return;
    }
    else if (err.detail && Array.isArray(err.detail)) {
        const messages = err.detail.map(e => e.msg || JSON.stringify(e)).join("\n");
        alert(info + "\n" + messages);
        return;
    }
    else if (err.detail) {
        alert(info + err.detail);
        return;
    }
    else if (typeof err === "string") {
        alert(info + err);
        return;
    }

    alert(info + JSON.stringify(err));
}
