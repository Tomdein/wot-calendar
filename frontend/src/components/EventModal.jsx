import { useRef, useState, useEffect, use } from "react";
import { twMerge } from 'tailwind-merge';
import { Dialog, DialogPanel, DialogTitle, Switch, Input, Button, RadioGroup, Radio } from "@headlessui/react";
import { CheckCircleIcon } from '@heroicons/react/24/solid'
import Collapsible from "./Collapsible";
import CollapsibleHorizontal from "./CollapsibleHorizontal";
import MarkdownEditor from "./MarkdownEditor";
import { is } from "date-fns/locale";

export default function EventModal({ show, onClose, isEditEvent, event, setEvent, nick, events, setEvents, eventTypes, API_URL, fetchEventsFn, className = "", ...props }) {
    const [createFormSendToDiscord, setCreateFormSendToDiscord] = useState(true);

    // For equal height columns in event modal
    // const leftRef = useRef(null);
    const [leftHeight, setLeftHeight] = useState("auto");
    const [leftRef, setLeftRef] = useState(null);

    const varsMarkdown = { ...event, nick: nick };

    useEffect(() => {
        if (leftRef) {
            setLeftHeight(leftRef.offsetHeight + "px");
        }
    }, [event, show, leftRef]);
    // re-measure when modal opens or left content changes

    const handleCreateEvent = async () => {
        var payload = { date: event.date, time: event.time, type: event.type, commander: event.commander, nick, timestamp: Math.floor(Date.now() / 1000) };
        if (event.message) {
            payload.message = event.message;
        }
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
                date: event.date,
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

        const payload = { content: processedMarkdownString };
        const respDiscord = await fetch(`${API_URL}/events/${event.id}/post_to_discord`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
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

    const isFilledAll = event.date && event.time && event.type && event.commander;

    return (
        <Dialog
            open={show}
            onClose={onClose}
            className={twMerge(`fixed inset-0 z-10 flex items-center justify-center bg-black/70 ${className}`)}
        >
            <DialogPanel className="flex items-start">
                {/* LEFT panel - natural height */}
                <div ref={(node) => setLeftRef(node)} className="bg-gray-800/70 p-4 rounded-l-4xl max-md:rounded-r-4xl w-80 text-md/6 ">
                    <DialogTitle className="text-lg font-medium mb-2">{isEditEvent ? "Upravit událost" : "Vytvořit událost"}</DialogTitle>
                    <label className="block mb-2">
                        Den:
                        <Input
                            type="date"
                            value={event.date}
                            onChange={(e) =>
                                setEvent({ ...event, date: e.target.value })
                            }
                            className="w-full text-sm px-3 py-1.5 rounded-full bg-gray-700 text-white" />
                    </label>

                    <label className="block mb-2">
                        Čas:
                        <Input
                            type="time"
                            value={event.time}
                            onChange={(e) =>
                                setEvent({ ...event, time: e.target.value })
                            }
                            className="w-full text-sm px-3 py-1.5 rounded-full bg-gray-700 text-white"
                        />
                    </label>

                    <label className="block mb-2">
                        Událost:
                        <div className="w-full px-0">
                            <div className="mx-auto w-full max-w-md">
                                <RadioGroup value={event.type} onChange={(value) => setEvent({ ...event, type: value })} aria-label="Server size" className="space-y-2">
                                    {eventTypes.map((t) => (
                                        <Radio
                                            key={t}
                                            value={t}
                                            className="group relative flex cursor-pointer rounded-full bg-gray-700 px-4 py-1.5 text-white shadow-md transition focus:not-data-focus:outline-none data-checked:bg-gray-700/50 data-focus:outline data-focus:outline-white"
                                        >
                                            <div className="flex w-full items-center justify-between">
                                                <div className="text-sm/6">
                                                    <p className="font-semibold text-white">{t}</p>
                                                    {/* <div className="flex gap-2 text-white/50">
                                                        <div>{t}</div>
                                                    </div> */}
                                                </div>
                                                <CheckCircleIcon className="size-6 fill-white opacity-0 transition group-data-checked:opacity-100" />
                                            </div>
                                        </Radio>
                                    ))}
                                </RadioGroup>
                            </div>
                        </div>
                    </label>

                    <label className="block mb-2">
                        Velitel:
                        <Input
                            type="text"
                            value={event.commander}
                            onChange={(e) =>
                                setEvent({ ...event, commander: e.target.value })
                            }
                            className="w-full text-sm px-3.5 py-1.5 rounded-full bg-gray-700 text-white"
                        />
                    </label>

                    <div className={`${(!isFilledAll ? "mb-2" : "max-md:mb-2 mb-8")} text-sm flex flex-row gap-2`}>
                        <Switch
                            checked={createFormSendToDiscord}
                            onChange={setCreateFormSendToDiscord}
                            className="group inline-flex h-7 w-14 cursor-pointer rounded-full bg-gray-700 p-1 ease-in-out focus:not-data-focus:outline-none transition duration-200 data-checked:bg-blue-500 data-focus:outline data-focus:outline-white"
                        >
                            <span
                                aria-hidden="true"
                                className="pointer-events-none size-5 translate-x-0 rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out group-data-checked:translate-x-7">

                            </span>
                        </Switch>
                        <div className="flex flex-col justify-center">
                            Odeslat na Discord
                        </div>
                    </div>

                    <div className={`${(!isFilledAll ? "mb-4" : "mb-10")} md:hidden`}>
                        <Collapsible title="Zpráva">
                            <MarkdownEditor
                                onSend={handleSendMarkdown}
                                vars={varsMarkdown}
                                markdown={event.message}
                                setMarkdown={(md) => setEvent(e => ({ ...e, message: md }))}
                            />
                        </Collapsible>
                    </div>

                    {!isFilledAll && (
                        <div className="text-xs text-red-300 italic mb-2">
                            *Vyplň všechna pole
                        </div>
                    )}

                    <div hidden={isEditEvent} >
                        <Button
                            disabled={!isFilledAll}
                            onClick={handleCreateEvent}
                            className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded-full w-full disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Create
                        </Button>

                    </div>

                    <div hidden={!isEditEvent} >
                        <div className="block mb-2">
                            <div className="text-xs text-gray-300 italic">Vytvořil: {event.created_by}</div>
                        </div>

                        <div className="block mb-4">
                            <div className="text-xs text-gray-300 italic">Naposledy upravil: {event.last_modified_by ? event.last_modified_by : "--"}</div>
                        </div>

                        <div className="flex justify-between gap-2 mb-2">
                            <Button
                                onClick={handleUpdateEvent}
                                className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded-full flex-1"
                            >
                                Update
                            </Button>

                            <Button
                                onClick={handleDeleteEvent}
                                className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-full flex-1"
                            >
                                Delete
                            </Button>
                            <Button
                                disabled={!!(event.discord_url)}
                                onClick={() => { sendToDiscordAndUpdate(event) }}
                                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-full flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Send to Discord
                            </Button>
                        </div>
                    </div>
                </div>

                {/* RIGHT panel - locked to left panel height */}
                <div
                    className="hidden md:flex flex-col bg-gray-700 rounded-r-4xl overflow-hidden"
                    style={{ height: leftHeight }}
                >
                    <div className="flex-1 overflow-auto">
                        <CollapsibleHorizontal title="Zpráva">
                            <MarkdownEditor
                                onSend={handleSendMarkdown}
                                vars={varsMarkdown}
                                markdown={event.message}
                                setMarkdown={(md) => setEvent(e => ({ ...e, message: md }))}
                            />
                        </CollapsibleHorizontal>
                    </div>
                </div>
            </DialogPanel>
        </Dialog >
    );
}