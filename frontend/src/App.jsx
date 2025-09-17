import { useRef, useEffect, useState } from "react";
import { Dialog } from "@headlessui/react";
import { format, addDays, startOfWeek, set } from "date-fns";
import { cs } from "date-fns/locale";

import MarkdownEditor from "./components/MarkdownEditor";
import Collapsible from "./components/Collapsible";
import CollapsibleHorizontal from "./components/CollapsibleHorizontal";

// Use relative API path (proxied by nginx to backend)
const API_URL = "/api";

export default function App() {
    const [nick, setNick] = useState(localStorage.getItem("nick") || "");
    const [isAdmin, setIsAdmin] = useState(localStorage.getItem("isAdmin") || false);
    const [events, setEvents] = useState([]);
    const [showNickModal, setShowNickModal] = useState(false);
    const [showEventModal, setShowEventModal] = useState(false);
    const [showEditEventModal, setShowEditEventModal] = useState(false);
    const [eventTypes, setEventTypes] = useState([]);

    const [message, setMessage] = useState("");
    function handleSubmit() {
        console.log("Raw message:", message);
        // Optionally send to backend, which can replace {commander}, etc.
    }

    // Event form state
    const [editEvent, setEditEvent] = useState({
        id: "", day: "", time: "19:50", type: "",
        commander: nick, created_by: "", last_modified_by: "",
        discord_url: ""
    });

    const [createFormSendToDiscord, setCreateFormSendToDiscord] = useState(true);

    // For equal height columns in event modal
    const leftRef = useRef(null);
    const [leftHeight, setLeftHeight] = useState("auto");
    useEffect(() => {
        if (leftRef.current) {
            setLeftHeight(leftRef.current.offsetHeight + "px");
        }
    }, [editEvent, showEventModal]);
    // re-measure when modal opens or left content changes

    useEffect(() => {
        fetch(`${API_URL}/types`).then(r => r.json()).then(setEventTypes);
    }, []);

    function fetchEvents() {
        const start = format(new Date(), "yyyy-MM-dd");
        const end = format(addDays(new Date(), 28), "yyyy-MM-dd");
        fetch(`${API_URL}/events?start=${start}&end=${end}`)
            .then(r => r.json())
            .then(setEvents);
    }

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

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleSetNick = async (nickInput) => {
        const resp = await fetch(`${API_URL}/setnick`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nick: nickInput }),
        });
        const data = await resp.json();
        setNick(data.nick);
        setIsAdmin(data.isAdmin);
        localStorage.setItem("nick", data.nick);
        localStorage.setItem("isAdmin", data.isAdmin);
        setShowNickModal(false);
    };

    const handleCreateEvent = async () => {
        const payload = { day: editEvent.day, time: editEvent.time, type: editEvent.type, commander: editEvent.commander, nick };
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
        setShowEventModal(false);
    };

    // Update event (PUT or PATCH request to your API)
    const handleUpdateEvent = async () => {
        if (!editEvent) return;

        const resp = await fetch(`${API_URL}/events/${editEvent.id}`, {
            method: "PUT", // or PATCH depending on your API
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                day: editEvent.day,
                time: editEvent.time,
                type: editEvent.type,
                commander: editEvent.commander,
                nick: nick,
            }),
        });

        if (resp.ok) {
            // Optionally refresh events list

            const updatedEvent = await resp.json();
            var eventIdx = events.findIndex(e => e.id === updatedEvent.id);
            events[eventIdx] = updatedEvent;
            setEvents([...events]);

            setShowEditEventModal(false);
        }
    };

    // Delete event with confirmation
    const handleDeleteEvent = async () => {
        if (!editEvent) return;

        const confirmed = window.confirm("Opravdu chcete tuto událost smazat?");
        if (!confirmed) return;

        const resp = await fetch(`${API_URL}/events/${editEvent.id}?nick=${encodeURIComponent(nick)}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
        });

        if (resp.ok) {
            // Optionally refresh events list
            fetchEvents();
            setShowEditEventModal(false);
        }
    };

    const openEditModal = (event) => {
        setEditEvent(event);
        setShowEditEventModal(true);
    };

    // Build weeks (4 weeks shown)
    const today = new Date();
    const start = startOfWeek(today, { weekStartsOn: 1 }); // Monday start
    const weeks = Array.from({ length: 4 }, (_, w) =>
        Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d))
    );

    const findEvent = (day) => {
        const key = format(day, "yyyy-MM-dd");
        return events.find(e => e.day === key);
    };

    // Set helpers
    const isSameDay = (d1, d2) =>
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();
    const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const todayStart = startOfDay(new Date());
    const isBeforeToday = (d) => startOfDay(d) < todayStart;

    function handleSendMarkdown({ markdown, vars, processedMarkdown }) {
        console.log("Sending Markdown:", { markdown, vars, processedMarkdown });
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4">
            <Collapsible title="Zpráva">
                <MarkdownEditor onSend={handleSendMarkdown} vars={{ commander: "Alice", nick: "Bob42" }} />
            </Collapsible>
            <h1 className="text-2xl font-bold mb-4 flex items-center gap-4">
                <div className={`relative overflow-hidden aspect-square w-[80px] bg-cover bg-center bg-no-repeat`}
                    style={{ backgroundImage: `url("/emblem_195x195.png")` }}>
                </div>
                <div className="text-orange-400 inline">
                    [CUPKY]
                </div>
                <div>
                    KŘUPKA CREW
                </div>
            </h1>
            <div className="flex gap-2 mb-4">
                <button onClick={() => setShowNickModal(true)} className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700">Zadej in-game jméno</button>
                {isAdmin && <button onClick={() => setShowEventModal(true)} className="px-3 py-2 rounded bg-green-600 hover:bg-green-700">Vytvoř událost</button>}
            </div>

            {<div key="calendar-header" className="grid grid-cols-7 gap-2">
                {weeks[0].map((day, di) => {
                    return (
                        <div key={di} className="rounded p-2 min-h-[20px] flex flex-col justify-between">
                            <div className="text-sm text-gray-400">{format(day, "EEEE", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</div>
                        </div>
                    );
                })}
            </div>}

            <div className="grid gap-6">
                {weeks.map((week, wi) => (
                    <div key={wi} className="grid grid-cols-7 gap-2">
                        {week.map((day, di) => {
                            const event = findEvent(day);

                            const grayOut = isBeforeToday(day) ? "opacity-50" : null;
                            const highlightToday = isSameDay(day, today) ? "border-2 border-blue-500" : null;
                            const edgePercent = 30; // how far from edges the fade begins (adjust as you like)

                            return (
                                <div key={di} className={`relative overflow-hidden border border-gray-700 rounded p-2 min-h-[100px] flex flex-col justify-between ${grayOut} ${highlightToday} bg-cover bg-center bg-no-repeat`}
                                    style={event && event.image_url ? { backgroundImage: `url(${event.image_url})` } : {}}>

                                    {/* Gradient overlay (on top of image). pointer-events-none so it doesn't block clicks */}
                                    {event ? (
                                        <div
                                            className="absolute inset-0 pointer-events-none z-0"
                                            style={{
                                                background: `linear-gradient(to right,
                                            rgba(0, 0, 0, 0.9) 0px,
                                            rgba(10, 13, 17, 0) ${edgePercent}%,
                                            rgba(10, 13, 17, 0) calc(100% - ${edgePercent}%),
                                            rgba(0, 0, 0, 0.9) 100%)`
                                                /* rgba(31,41,55) ≈ Tailwind gray-800; change alpha for strength */
                                            }}
                                        />) : null}
                                    {event ? (
                                        <div
                                            className="absolute inset-0 pointer-events-none z-0"
                                            style={{
                                                background: `linear-gradient(to bottom,
                                            rgba(0, 0, 0, 0.9) 0px,
                                            rgba(10, 13, 17, 0) ${edgePercent}%)`
                                                /* rgba(31,41,55) ≈ Tailwind gray-800; change alpha for strength */
                                            }}
                                        />) : null}


                                    {/* Content — put above the overlay */}
                                    <div className="relative z-10">
                                        <div className="flex justify-between items-start">
                                            <div className="text-sm text-gray-200">{format(day, "doM", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</div>

                                            {!grayOut && isAdmin ? (event ? (
                                                <button className="text-sm text-blue-500 hover:text-blue-700" onClick={() => openEditModal(event)}>
                                                    <svg
                                                        className="h-4 w-4"
                                                        fill="currentColor"
                                                        strokeWidth={2}
                                                        viewBox="0 0 512 512"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                    ><path d="M495.6 49.23l-32.82-32.82C451.8 5.471 437.5 0 423.1 0c-14.33 0-28.66 5.469-39.6 16.41L167.5 232.5C159.1 240 154.8 249.5 152.4 259.8L128.3 367.2C126.5 376.1 133.4 384 141.1 384c.916 0 1.852-.0918 2.797-.2813c0 0 74.03-15.71 107.4-23.56c10.1-2.377 19.13-7.459 26.46-14.79l217-217C517.5 106.5 517.4 71.1 495.6 49.23zM461.7 94.4L244.7 311.4C243.6 312.5 242.5 313.1 241.2 313.4c-13.7 3.227-34.65 7.857-54.3 12.14l12.41-55.2C199.6 268.9 200.3 267.5 201.4 266.5l216.1-216.1C419.4 48.41 421.6 48 423.1 48s3.715 .4062 5.65 2.342l32.82 32.83C464.8 86.34 464.8 91.27 461.7 94.4zM424 288c-13.25 0-24 10.75-24 24v128c0 13.23-10.78 24-24 24h-304c-13.22 0-24-10.77-24-24v-304c0-13.23 10.78-24 24-24h144c13.25 0 24-10.75 24-24S229.3 64 216 64L71.1 63.99C32.31 63.99 0 96.29 0 135.1v304C0 479.7 32.31 512 71.1 512h303.1c39.69 0 71.1-32.3 71.1-72L448 312C448 298.8 437.3 288 424 288z" /></svg>
                                                </button>
                                            ) : (
                                                <button className="text-sm text-blue-500 hover:text-blue-700" onClick={() => { setEditEvent({ ...editEvent, day: format(day, "yyyy-MM-dd") }); setShowEventModal(true) }}>
                                                    <svg
                                                        className="h-4 w-4"
                                                        fill="currentColor"
                                                        strokeWidth={2}
                                                        viewBox="0 0 512 512"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                    ><path d="M417.4,224H288V94.6c0-16.9-14.3-30.6-32-30.6c-17.7,0-32,13.7-32,30.6V224H94.6C77.7,224,64,238.3,64,256  c0,17.7,13.7,32,30.6,32H224v129.4c0,16.9,14.3,30.6,32,30.6c17.7,0,32-13.7,32-30.6V288h129.4c16.9,0,30.6-14.3,30.6-32  C448,238.3,434.3,224,417.4,224z" /></svg>
                                                </button>
                                            )) : null
                                            }
                                        </div>

                                        {event ? (
                                            event.discord_url ? (
                                                <a href={event.discord_url} target="_blank" rel="noopener noreferrer" className="mt-2 block bg-purple-700 rounded p-1 text-sm text-center hover:bg-purple-600 opacity-85">
                                                    <div className="opacity-100"></div>{event.type} {event.time}
                                                    <div className="text-xs text-gray-300 italic">{event.commander}</div>
                                                </a>
                                            ) : (
                                                <div target="_blank" rel="noopener noreferrer" className="mt-2 block bg-gray-800 rounded p-1 text-sm text-center opacity-85">
                                                    <div className="opacity-100"></div>{event.type} {event.time}
                                                    <div className="text-xs text-gray-300 italic">{event.commander}</div>
                                                </div>
                                            )

                                        ) : (
                                            <div className="text-xs text-gray-500 italic">No event</div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* Nick Modal */}
            <Dialog open={showNickModal} onClose={() => setShowNickModal(false)} className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-50">
                <Dialog.Panel className="bg-gray-800 p-4 rounded w-80">
                    <Dialog.Title className="text-lg mb-2">Zadej in-game nick</Dialog.Title>
                    <input type="text" defaultValue={nick} onChange={e => setNick(e.target.value)} className="w-full p-2 rounded bg-gray-700 text-white mb-3" />
                    <button onClick={() => handleSetNick(nick)} className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded w-full">Save</button>
                </Dialog.Panel>
            </Dialog>

            {/* Event Modal */}
            <Dialog
                open={showEventModal}
                onClose={() => { setShowEventModal(false); }}
                className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-50"
            >
                <Dialog.Panel className="flex items-start">
                    {/* LEFT panel - natural height */}
                    <div ref={leftRef} className="bg-gray-800 p-4 rounded-l w-96">
                        <Dialog.Title className="text-lg mb-2">Vytvoř událost</Dialog.Title>
                        <label className="block mb-2">
                            Den:
                            <input
                                type="date"
                                value={editEvent.day}
                                onChange={(e) =>
                                    setEditEvent({ ...editEvent, day: e.target.value })
                                }
                                className="w-full p-2 rounded bg-gray-700 text-white" />
                        </label>

                        <label className="block mb-2">
                            Čas:
                            <input
                                type="time"
                                value={editEvent.time}
                                onChange={(e) =>
                                    setEditEvent({ ...editEvent, time: e.target.value })
                                }
                                className="w-full p-2 rounded bg-gray-700 text-white"
                            />
                        </label>

                        <label className="block mb-2">
                            Událost:
                            <select
                                value={editEvent.type}
                                onChange={(e) =>
                                    setEditEvent({ ...editEvent, type: e.target.value })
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
                                value={editEvent.commander}
                                onChange={(e) =>
                                    setEditEvent({ ...editEvent, commander: e.target.value })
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

                        <div className="mb-4 md:hidden">
                            <Collapsible title="Zpráva">
                                <MarkdownEditor
                                    onSend={handleSendMarkdown}
                                    vars={{ commander: "Alice", nick: "Bob42" }}
                                />
                            </Collapsible>
                        </div>

                        {(!editEvent.day ||
                            !editEvent.time ||
                            !editEvent.type ||
                            !editEvent.commander) && (
                                <label>
                                    <div className="text-xs text-red-300 italic mb-2">
                                        *Vyplň všechna pole
                                    </div>
                                </label>
                            )}

                        <button
                            disabled={
                                !(
                                    editEvent.day &&
                                    editEvent.time &&
                                    editEvent.type &&
                                    editEvent.commander
                                )
                            }
                            onClick={handleCreateEvent}
                            className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded w-full disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Create
                        </button>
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
                                    vars={{ ...editEvent, nick: nick }}
                                />
                            </CollapsibleHorizontal>
                        </div>
                    </div>
                </Dialog.Panel>
            </Dialog>

            {/* Edit Event Modal */}
            <Dialog
                open={showEditEventModal}
                onClose={() => setShowEditEventModal(false)}
                className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-50"
            >
                <Dialog.Panel className="bg-gray-800 p-4 rounded w-96">
                    <Dialog.Title className="text-lg mb-2">Upravit událost</Dialog.Title>

                    <label className="block mb-2">
                        Den:
                        <input
                            type="date"
                            value={editEvent.day}
                            onChange={e => setEditEvent({ ...editEvent, day: e.target.value })}
                            className="w-full p-2 rounded bg-gray-700 text-white"
                        />
                    </label>

                    <label className="block mb-2">
                        Čas:
                        <input
                            type="time"
                            value={editEvent.time}
                            onChange={e => setEditEvent({ ...editEvent, time: e.target.value })}
                            className="w-full p-2 rounded bg-gray-700 text-white"
                        />
                    </label>

                    <label className="block mb-2">
                        Událost:
                        <select
                            value={editEvent.type}
                            onChange={e => setEditEvent({ ...editEvent, type: e.target.value })}
                            className="w-full p-2 rounded bg-gray-700 text-white"
                        >
                            <option value="">Vyber...</option>
                            {eventTypes.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </label>

                    <label className="block mb-2">Velitel:
                        <input
                            type="text"
                            value={editEvent.commander}
                            onChange={e => setEditEvent({ ...editEvent, commander: e.target.value })}
                            className="w-full p-2 rounded bg-gray-700 text-white"
                        />
                    </label>

                    <div className="block mb-2">
                        <div className="text-xs text-gray-300 italic">Vytvořil: {editEvent.created_by}</div>
                    </div>

                    <div className="block mb-4">
                        <div className="text-xs text-gray-300 italic">Naposledy upravil: {editEvent.last_modified_by ? editEvent.last_modified_by : "--"}</div>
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
                            disabled={!!(editEvent.discord_url)}
                            onClick={() => { sendToDiscordAndUpdate(editEvent) }}
                            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Send to Discord
                        </button>
                    </div>
                </Dialog.Panel>
            </Dialog>
        </div>
    );
}
