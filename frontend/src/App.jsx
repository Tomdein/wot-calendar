import { useEffect, useState } from "react";
import { TrashIcon, PlusIcon, PencilSquareIcon, ArrowPathIcon } from '@heroicons/react/24/solid'
import { FaDiscord } from "react-icons/fa";
import { format, addDays, startOfWeek, set } from "date-fns";
import { cs } from "date-fns/locale";
import { RibbonContainer, RightCornerRibbon } from "./components/Ribbon";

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

            <div>
                Přihlášen jako: <span className="font-mono">{nick || <i>nikdo</i>}</span> {isAdmin && <span className="text-sm text-yellow-400">(admin)</span>}
                {!nick && <span className="text-sm text-red-400"> - musíš zadat nick!</span>}
            </div>
            <div className="flex gap-2 mb-4">
                <button onClick={() => setShowNickModal(true)} className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700">Zadej in-game jméno</button>
                {isAdmin && <button onClick={() => setShowDefaultMessageModal(true)} className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700">Edituj výchozí zprávu</button>}
                {isAdmin && <button onClick={() => setShowEventModal(true)} className="px-3 py-2 rounded bg-green-600 hover:bg-green-700">Vytvoř událost</button>}
            </div>

            <div className="mt-8">
                <h2 className="text-lg font-bold mb-2">Kalendář</h2>
                <button onClick={fetchEvents} className="absolute top-4 right-4 p-2 rounded-full bg-gray-800 hover:bg-gray-700">
                    <ArrowPathIcon className="h-6 w-6 text-white" />
                </button>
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
                                <RibbonContainer key={di} className={`${event?.discord_url ? "cursor-pointer" : ""}`}>
                                    <div className={`relative h-full overflow-hidden border border-gray-700 rounded p-2 min-h-[100px] flex flex-col justify-between ${grayOut} ${highlightToday} bg-cover bg-center bg-no-repeat`}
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
                                                            <PencilSquareIcon className="h-4 w-4 text-blue-600 hover:text-blue-800 cursor-pointer" onClick={() => openEditModal(event)} />
                                                        )
                                                    ) : (
                                                        <PlusIcon className="h-4 w-4 text-green-600 hover:text-green-800 cursor-pointer" onClick={() => { setEditEvent({ ...editEvent, date: format(date, "yyyy-MM-dd") }); setShowEventModal(true) }} />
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
                                    <RightCornerRibbon hidden={!event?.discord_url} withStripes animate
                                        classNameRibbon="fill-indigo-500 group-hover:fill-blue-500"
                                        classNameStripe="fill-indigo-700 group-hover:fill-blue-700"
                                    >
                                        <div className="flex items-center justify-center">
                                            <FaDiscord className="inline h-4 w-4 text-white" />
                                            {/* <FaDiscord className="absolute h-4 w-4 text-white transition-opacity duration-200 group-hover:opacity-0" /> */}
                                            {/* <span className="inline opacity-0 group-hover:opacity-100 transition-opacity duration-200">Discord</span> */}
                                        </div>
                                    </RightCornerRibbon>
                                </RibbonContainer>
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
