import { API_URL } from './const';

export { handleCreateEvent, handleUpdateEvent, handleDeleteEvent, sendToDiscord };

const handleCreateEvent = async (event, events, setEvents, sendMessageToDiscord, nick) => {
    var payload = { 
        date: event.date, 
        time: event.time, 
        type: event.type, 
        commander: event.commander, 
        nick, 
        timestamp: Math.floor(Date.now() / 1000) 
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
        alert(err.detail || "Error creating event");
        return resp;
    }

    var newEvent = await resp.json();

    const varsMarkdown = { ...event, nick: nick };
    if (sendMessageToDiscord) {
        newEvent = await sendToDiscord(newEvent, varsMarkdown);
    }

    setEvents([...events, newEvent]);

    return resp;
};

// Update event (PUT or PATCH request to your API)
const handleUpdateEvent = async (event, events, setEvents, nick) => {
    if (!event) return;

    var payload = { 
        date: event.date, 
        time: event.time, 
        type: event.type, 
        commander: event.commander, 
        nick: nick, 
        timestamp: Math.floor(Date.now() / 1000) 
    };

    if (event.message) {
        payload.message = event.message;
    }

    const resp = await fetch(`${API_URL}/legacy/events/${event.id}`, {
        method: "PUT", // or PATCH depending on your API
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (resp.ok) {
        // Optionally refresh events list

        const updatedEvent = await resp.json();
        var eventIdx = events.findIndex(e => e.id === updatedEvent.id);
        events[eventIdx] = updatedEvent;
        setEvents([...events]);
    }

    return resp;
};

// Delete event with confirmation
const handleDeleteEvent = async (event, events, setEvents, nick, fetchEventsFn, needsConfirmation = true) => {
    if (!event) return resp;

    if (needsConfirmation) {
        const confirmed = window.confirm("Opravdu chcete tuto událost smazat?");
        if (!confirmed) return resp;
    }

    const resp = await fetch(`${API_URL}/legacy/events/${event.id}?nick=${encodeURIComponent(nick)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
    });

    if (resp.ok) {
        // Optionally refresh events list
        fetchEventsFn();
    }

    return resp;
};

async function sendToDiscord(event, varsMarkdown) {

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

    var editedEvent = event;
    editedEvent.message = processedMarkdownString;

    await handleUpdateEvent(editedEvent, [], () => { }, varsMarkdown.nick);
    const respDiscord = await fetch(`${API_URL}/legacy/events/${event.id}/post_to_discord`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
    });
    if (!respDiscord.ok) {
        const err = await respDiscord.json();
        alert(err.detail || "Error posting to Discord");
        return
    }

    return await respDiscord.json();
}
