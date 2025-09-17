import { useRef, useState, useEffect, use } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import Collapsible from "./Collapsible";
import CollapsibleHorizontal from "./CollapsibleHorizontal";
import MarkdownEditor from "./MarkdownEditor";

export default function EventModal({ show, onClose, isEditEvent, event, setEvent, nick, events, setEvents, eventTypes, API_URL, fetchEventsFn }) {
    const [createFormSendToDiscord, setCreateFormSendToDiscord] = useState(true);

    // For equal height columns in event modal
    // const leftRef = useRef(null);
    const [leftHeight, setLeftHeight] = useState("auto");
    const [leftRef, setLeftRef] = useState(null);

    useEffect(() => {
        if (leftRef) {
            setLeftHeight(leftRef.offsetHeight + "px");
        }
    }, [event, show, leftRef]);
    // re-measure when modal opens or left content changes

    const handleCreateEvent = async () => {
        const payload = { day: event.day, time: event.time, type: event.type, commander: event.commander, nick };
        const resp = await fetch(`${API_URL}/events`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        if (!resp.ok) {
            const err = await resp.json();
            alert(err.detail || "Error creating event");
            return;
        }

        var newEvent = await resp.json();

        if (createFormSendToDiscord) {
            newEvent = await sendToDiscord(newEvent);
        }

        setEvents([...events, newEvent]);
        onClose();
    };

    // Update event (PUT or PATCH request to your API)
    const handleUpdateEvent = async () => {
        if (!event) return;

        const resp = await fetch(`${API_URL}/events/${event.id}`, {
            method: "PUT", // or PATCH depending on your API
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                day: event.day,
                time: event.time,
                type: event.type,
                commander: event.commander,
                nick: nick,
            }),
        });

        if (resp.ok) {
            // Optionally refresh events list

            const updatedEvent = await resp.json();
            var eventIdx = events.findIndex(e => e.id === updatedEvent.id);
            events[eventIdx] = updatedEvent;
            setEvents([...events]);

            onClose();
        }
    };

    // Delete event with confirmation
    const handleDeleteEvent = async () => {
        if (!event) return;

        const confirmed = window.confirm("Opravdu chcete tuto událost smazat?");
        if (!confirmed) return;

        const resp = await fetch(`${API_URL}/events/${event.id}?nick=${encodeURIComponent(nick)}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
        });

        if (resp.ok) {
            // Optionally refresh events list
            fetchEventsFn();
            onClose();
        }
    };

    async function sendToDiscord(event) {
        const respDiscord = await fetch(`${API_URL}/events/${event.id}/post_to_discord`, {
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

    async function sendToDiscordAndUpdate(event) {
        const newEvent = await sendToDiscord(event);
        if (!newEvent) return;

        // Update event in state
        setEditEvent(newEvent);
        setEvents(e => e.map(ev => ev.id === newEvent.id ? newEvent : ev));
    }

    function handleSendMarkdown({ markdown, vars, processedMarkdown }) {
        console.log("Sending Markdown:", { markdown, vars, processedMarkdown });
    }

    return (
        <Dialog
            open={show}
            onClose={onClose}
            className="fixed inset-0 z-10 flex items-center justify-center bg-black/70"
        >
            <DialogPanel className="flex items-start">
                {/* LEFT panel - natural height */}
                <div ref={(node) => setLeftRef(node)} className="bg-gray-800 p-4 rounded-l w-96">
                    <DialogTitle className="text-lg mb-2">{isEditEvent ? "Upravit událost" : "Vytvořit událost"}</DialogTitle>
                    <label className="block mb-2">
                        Den:
                        <input
                            type="date"
                            value={event.day}
                            onChange={(e) =>
                                setEvent({ ...event, day: e.target.value })
                            }
                            className="w-full p-2 rounded bg-gray-700 text-white" />
                    </label>

                    <label className="block mb-2">
                        Čas:
                        <input
                            type="time"
                            value={event.time}
                            onChange={(e) =>
                                setEvent({ ...event, time: e.target.value })
                            }
                            className="w-full p-2 rounded bg-gray-700 text-white"
                        />
                    </label>

                    <label className="block mb-2">
                        Událost:
                        <select
                            value={event.type}
                            onChange={(e) =>
                                setEvent({ ...event, type: e.target.value })
                            }
                            className="w-full p-2 rounded bg-gray-700 text-white"
                        >
                            <option value="">Vyber...</option>
                            {eventTypes.map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block mb-2">
                        Velitel:
                        <input
                            type="text"
                            value={event.commander}
                            onChange={(e) =>
                                setEvent({ ...event, commander: e.target.value })
                            }
                            className="w-full p-2 rounded bg-gray-700 text-white"
                        />
                    </label>

                    <label className="block mb-2">
                        <input
                            type="checkbox"
                            checked={createFormSendToDiscord}
                            onChange={(e) => setCreateFormSendToDiscord(e.target.checked)}
                            className="mr-2"
                        />
                        Odeslat na Discord
                    </label>

                    {(!event.day ||
                        !event.time ||
                        !event.type ||
                        !event.commander) && (
                            <label>
                                <div className="text-xs text-red-300 italic mb-2">
                                    *Vyplň všechna pole
                                </div>
                            </label>
                        )}

                    <div hidden={isEditEvent} >
                        <button
                            disabled={
                                !(
                                    event.day &&
                                    event.time &&
                                    event.type &&
                                    event.commander
                                )
                            }
                            onClick={handleCreateEvent}
                            className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded w-full disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Create
                        </button>

                    </div>

                    <div hidden={!isEditEvent} >
                        <div className="block mb-2">
                            <div className="text-xs text-gray-300 italic">Vytvořil: {event.created_by}</div>
                        </div>

                        <div className="block mb-4">
                            <div className="text-xs text-gray-300 italic">Naposledy upravil: {event.last_modified_by ? event.last_modified_by : "--"}</div>
                        </div>

                        <div className="flex justify-between gap-2 mb-2">
                            <button
                                onClick={handleUpdateEvent}
                                className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded flex-1"
                            >
                                Update
                            </button>

                            <button
                                onClick={handleDeleteEvent}
                                className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded flex-1"
                            >
                                Delete
                            </button>
                            <button
                                disabled={!!(event.discord_url)}
                                onClick={() => { sendToDiscordAndUpdate(event) }}
                                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Send to Discord
                            </button>
                        </div>
                    </div>

                    <div className="mb-4 md:hidden">
                        <Collapsible title="Zpráva">
                            <MarkdownEditor
                                onSend={handleSendMarkdown}
                                vars={{ commander: "Alice", nick: "Bob42" }}
                            />
                        </Collapsible>
                    </div>
                </div>

                {/* RIGHT panel - locked to left panel height */}
                <div
                    className="hidden md:flex bg-gray-800 rounded-r flex-col overflow-hidden"
                    style={{ height: leftHeight }}
                >
                    <div className="flex-1 overflow-auto">
                        <CollapsibleHorizontal title="Zpráva">
                            <MarkdownEditor
                                onSend={handleSendMarkdown}
                                vars={{ ...event, nick: nick }}
                            />
                        </CollapsibleHorizontal>
                    </div>
                </div>
            </DialogPanel>
        </Dialog >
    );
}