import { useEffect, useState } from "react";
import { TrashIcon } from '@heroicons/react/24/solid'
import { format, addDays, startOfWeek, set } from "date-fns";
import { cs } from "date-fns/locale";

import MarkdownEditor from "./components/MarkdownEditor";
import Collapsible from "./components/Collapsible";
import CollapsibleHorizontal from "./components/CollapsibleHorizontal";
import EventModal from "./components/EventModal";
import NickModal from "./components/NickModal";
import DefaultMessageModal from "./components/DefaultMessageModal";

// Use relative API path (proxied by nginx to backend)
const API_URL = "/api";

export default function App() {
    const [nick, setNick] = useState(localStorage.getItem("nick") || "");
    const [isAdmin, setIsAdmin] = useState(localStorage.getItem("isAdmin") || false);
    const [events, setEvents] = useState([]);
    const [showNickModal, setShowNickModal] = useState(false);
    const [showDefaultMessageModal, setShowDefaultMessageModal] = useState(false);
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
        id: "", date: "", time: "19:50", type: "",
        commander: nick, created_by: "", last_modified_by: "",
        discord_url: "", message: localStorage.getItem("defaultMessage")
    });

    // ==================== Ctrl key handling ====================
    const [ctrlHeld, setCtrlHeld] = useState(false);
    function downHandler({ ctrlKey }) {
        if (ctrlKey === true) {
            setCtrlHeld(true);
        }
    }

    function upHandler({ ctrlKey }) {
        if (ctrlKey === false) {
            setCtrlHeld(false);
        }
    }

    useEffect(() => {
        window.addEventListener('keydown', downHandler);
        window.addEventListener('keyup', upHandler);
        return () => {
            window.removeEventListener('keydown', downHandler);
            window.removeEventListener('keyup', upHandler);
        };
    }, []);
    // ============================================================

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

    const findEvent = (date) => {
        const key = format(date, "yyyy-MM-dd");
        return events.find(e => e.date === key);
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
                {isAdmin && <button onClick={() => setShowDefaultMessageModal(true)} className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700">Edituj výchozí zprávu</button>}
                {isAdmin && <button onClick={() => setShowEventModal(true)} className="px-3 py-2 rounded bg-green-600 hover:bg-green-700">Vytvoř událost</button>}
            </div>

            {<div key="calendar-header" className="grid grid-cols-7 gap-2">
                {weeks[0].map((date, di) => {
                    return (
                        <div key={di} className="rounded p-2 min-h-[20px] flex flex-col justify-between">
                            <div className="text-sm text-gray-400">{format(date, "EEEE", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</div>
                        </div>
                    );
                })}
            </div>}

            <div className="grid gap-6">
                {weeks.map((week, wi) => (
                    <div key={wi} className="grid grid-cols-7 gap-2">
                        {week.map((date, di) => {
                            const event = findEvent(date);

                            const grayOut = isBeforeToday(date) ? "opacity-50" : null;
                            const highlightToday = isSameDay(date, today) ? "border-2 border-blue-500" : null;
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
                                            <div className="text-sm text-gray-200">{format(date, "doM", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</div>
                                            {!grayOut && isAdmin ? (
                                                event ? (
                                                    ctrlHeld ? (
                                                        <TrashIcon className="h-4 w-4 text-red-600 hover:text-red-800 cursor-pointer" onClick={async () => {
                                                            await fetch(`${API_URL}/events/${event.id}?nick=${encodeURIComponent(nick)}`, { method: "DELETE", headers: { "Content-Type": "application/json" } });
                                                            fetchEvents();
                                                        }} />
                                                    ) : (
                                                        <button className="text-sm text-blue-500 hover:text-blue-700" onClick={() => openEditModal(event)}>
                                                            <svg
                                                                className="h-4 w-4"
                                                                fill="currentColor"
                                                                strokeWidth={2}
                                                                viewBox="0 0 512 512"
                                                                xmlns="http://www.w3.org/2000/svg"
                                                            ><path d="M495.6 49.23l-32.82-32.82C451.8 5.471 437.5 0 423.1 0c-14.33 0-28.66 5.469-39.6 16.41L167.5 232.5C159.1 240 154.8 249.5 152.4 259.8L128.3 367.2C126.5 376.1 133.4 384 141.1 384c.916 0 1.852-.0918 2.797-.2813c0 0 74.03-15.71 107.4-23.56c10.1-2.377 19.13-7.459 26.46-14.79l217-217C517.5 106.5 517.4 71.1 495.6 49.23zM461.7 94.4L244.7 311.4C243.6 312.5 242.5 313.1 241.2 313.4c-13.7 3.227-34.65 7.857-54.3 12.14l12.41-55.2C199.6 268.9 200.3 267.5 201.4 266.5l216.1-216.1C419.4 48.41 421.6 48 423.1 48s3.715 .4062 5.65 2.342l32.82 32.83C464.8 86.34 464.8 91.27 461.7 94.4zM424 288c-13.25 0-24 10.75-24 24v128c0 13.23-10.78 24-24 24h-304c-13.22 0-24-10.77-24-24v-304c0-13.23 10.78-24 24-24h144c13.25 0 24-10.75 24-24S229.3 64 216 64L71.1 63.99C32.31 63.99 0 96.29 0 135.1v304C0 479.7 32.31 512 71.1 512h303.1c39.69 0 71.1-32.3 71.1-72L448 312C448 298.8 437.3 288 424 288z" /></svg>
                                                        </button>
                                                    )
                                                ) : (
                                                    <button className="text-sm text-blue-500 hover:text-blue-700" onClick={() => { setEditEvent({ ...editEvent, date: format(date, "yyyy-MM-dd") }); setShowEventModal(true) }}>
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

                                        {
                                            event ? (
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
                                            )
                                        }
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ))
                }
            </div >

            {/* Nick Modal props: show, onClose, nick, setNick, setIsAdmin, API_URL */}
            < NickModal
                show={showNickModal}
                onClose={() => setShowNickModal(false)}
                nick={nick}
                setNick={setNick}
                setIsAdmin={setIsAdmin}
                API_URL={API_URL}
            />

            <DefaultMessageModal
                show={showDefaultMessageModal}
                onClose={() => setShowDefaultMessageModal(false)}
            />

            {/* EventModal props: show, onClose, event, setEvent, nick, events, setEvents, eventTypes, API_URL, fetchEventsFn */}
            <EventModal
                show={showEventModal || showEditEventModal}
                onClose={() => { setShowEventModal(false); setShowEditEventModal(false); }}
                isEditEvent={showEditEventModal}
                event={editEvent}
                setEvent={setEditEvent}
                nick={nick}
                events={events}
                setEvents={setEvents}
                eventTypes={eventTypes}
                API_URL={API_URL}
                fetchEventsFn={fetchEvents}
            />
        </div >
    );
}
