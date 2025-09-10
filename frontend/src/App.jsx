import { useEffect, useState } from "react";
import { Dialog } from "@headlessui/react";
import { format, addDays, startOfWeek } from "date-fns";
import { cs } from "date-fns/locale";

// Use relative API path (proxied by nginx to backend)
const API_URL = "/api";

export default function App() {
    const [nick, setNick] = useState(localStorage.getItem("nick") || "");
    const [isAdmin, setIsAdmin] = useState(localStorage.getItem("isAdmin") || false);
    const [events, setEvents] = useState([]);
    const [showNickModal, setShowNickModal] = useState(false);
    const [showEventModal, setShowEventModal] = useState(false);
    const [eventTypes, setEventTypes] = useState([]);

    // Event form state
    const [formDay, setFormDay] = useState("");
    const [formTime, setFormTime] = useState("19:00");
    const [formType, setFormType] = useState("");

    useEffect(() => {
        fetch(`${API_URL}/types`).then(r => r.json()).then(setEventTypes);
    }, []);

    useEffect(() => {
        const start = format(new Date(), "yyyy-MM-dd");
        const end = format(addDays(new Date(), 28), "yyyy-MM-dd");
        fetch(`${API_URL}/events?start=${start}&end=${end}`)
            .then(r => r.json())
            .then(setEvents);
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
        const payload = { day: formDay, time: formTime, type: formType, nick, post_to_discord: true };
        const resp = await fetch(`${API_URL}/events`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (resp.ok) {
            const newEvent = await resp.json();
            setEvents([...events, newEvent]);
            setShowEventModal(false);
        } else {
            const err = await resp.json();
            alert(err.detail || "Error creating event");
        }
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

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4">
            <h1 className="text-2xl font-bold mb-4">[CUPKY]</h1>
            <div className="flex gap-2 mb-4">
                <button onClick={() => setShowNickModal(true)} className="px-3 py-2 rounded bg-blue-600">Zadej in-game jméno</button>
                {isAdmin && <button onClick={() => setShowEventModal(true)} className="px-3 py-2 rounded bg-green-600">Vytvoř událost</button>}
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
                            return (
                                <div key={di} className="border border-gray-700 rounded p-2 min-h-[100px] flex flex-col justify-between">
                                    <div className="text-sm text-gray-400">{format(day, "doM", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</div>
                                    {event ? (
                                        <a href={event.discord_url || "#"} target="_blank" rel="noopener noreferrer" className="mt-2 block bg-purple-700 rounded p-1 text-sm text-center hover:bg-purple-600">
                                            {event.type} at {event.time}
                                        </a>
                                    ) : (
                                        <div className="text-xs text-gray-500 italic">No event</div>
                                    )}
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
                    <button onClick={() => handleSetNick(nick)} className="px-3 py-2 bg-blue-600 rounded w-full">Save</button>
                </Dialog.Panel>
            </Dialog>

            {/* Event Modal */}
            <Dialog open={showEventModal} onClose={() => setShowEventModal(false)} className="fixed inset-0 z-10 flex items-center justify-center bg-black bg-opacity-50">
                <Dialog.Panel className="bg-gray-800 p-4 rounded w-96">
                    <Dialog.Title className="text-lg mb-2">Vytvoř událost</Dialog.Title>
                    <label className="block mb-2">Den:
                        <input type="date" value={formDay} onChange={e => setFormDay(e.target.value)} className="w-full p-2 rounded bg-gray-700 text-white" />
                    </label>
                    <label className="block mb-2">Čas:
                        <input type="time" value={formTime} onChange={e => setFormTime(e.target.value)} className="w-full p-2 rounded bg-gray-700 text-white" />
                    </label>
                    <label className="block mb-4">Událost:
                        <select value={formType} onChange={e => setFormType(e.target.value)} className="w-full p-2 rounded bg-gray-700 text-white">
                            <option value="">Vyber...</option>
                            {eventTypes.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </label>
                    <button onClick={handleCreateEvent} className="px-3 py-2 bg-green-600 rounded w-full">Create</button>
                </Dialog.Panel>
            </Dialog>
        </div>
    );
}
