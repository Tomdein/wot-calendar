import { useRef, useState, useEffect, use } from "react";
import { twMerge } from 'tailwind-merge';
import { useSelector } from "react-redux";
import { format } from "date-fns";
import { Input, Switch, RadioGroup, Radio } from "@headlessui/react";
import { CheckCircleIcon, ChevronDownIcon, ChevronUpIcon, UserGroupIcon } from '@heroicons/react/24/solid'
import Collapsible from "./Collapsible";
import CollapsibleHorizontal from "./CollapsibleHorizontal";
import MarkdownEditor from "./MarkdownEditor";
import { is } from "date-fns/locale";

import {
    MultiSelect,
    MultiSelectContent,
    MultiSelectGroup,
    MultiSelectItem,
    MultiSelectTrigger,
    MultiSelectValue,
} from "@/components/ui/multi-select";

import { Dialog, DialogContent, DialogTitle, DialogPortal } from "@/components/ui/dialog";
// import { Switch } from "@/components/ui/switch";
// import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { Label } from "@/components/ui/label";

import { API_URL } from "../utils/const";

import {
    handleCreateEvent as handleCreateEventFunc,
    handleUpdateEvent as handleUpdateEventFunc,
    handleDeleteEvent as handleDeleteEventFunc,
    sendToDiscord as sendToDiscordFunc
} from "../utils/handlersDiscord";

export default function EventModal({ show, onClose, isEditEvent, event, setEvent, eventTypes, teams = [], className = "", ...props }) {
    const nick = useSelector(state => state.auth.nick);
    const [createFormSendToDiscord, setCreateFormSendToDiscord] = useState(true);

    // For equal height columns in event modal
    // const leftRef = useRef(null);
    const [leftHeight, setLeftHeight] = useState("auto");
    const [leftRef, setLeftRef] = useState(null);
    const scrollRef = useRef(null);

    const [canScrollUp, setCanScrollUp] = useState(false)
    const [canScrollDown, setCanScrollDown] = useState(false)

    const varsMarkdown = {
        ...event,
        nick: nick,
        time: event.event_at ? format(new Date(event.event_at), "HH:mm") : 'time error',
        date: event.event_at ? format(new Date(event.event_at), "dd.MM.yyyy") : 'date error'
    };

    useEffect(() => {
        if (leftRef) {
            setLeftHeight(leftRef.offsetHeight + "px");
        }
    }, [event, show, leftRef]);
    // re-measure when modal opens or left content changes

    useEffect(() => {
        updateScrollState();
    }, [show]);

    // Initialize selectedTeams when event or teams change
    useEffect(() => {
        if (event.team && teams.data && teams.data.length > 0 && (!event.selectedTeams || event.selectedTeams.length === 0)) {
            const team = teams.data.find(t => t.id === event.team);
            if (team) {
                setEvent(prev => ({
                    ...prev,
                    selectedTeams: [team]
                }));
            }
        }
    }, [event.team, teams.data, setEvent]);

    const scrollRefCallback = (node) => {
        if (!node) return;

        scrollRef.current = node;

        const observer = new ResizeObserver(() => {
            updateScrollState();
        });

        observer.observe(scrollRef.current);

        return () => observer.disconnect();
    }

    const handleCreateEvent = () => {
        handleCreateEventFunc(event, nick, createFormSendToDiscord);
        onClose();
    }

    // Update event (PUT or PATCH request to your API)
    const handleUpdateEvent = async () => {
        const resp = await handleUpdateEventFunc(event, nick);

        if (resp.ok) {
            onClose();
        }
    };

    // Delete event with confirmation
    const handleDeleteEvent = async () => {
        const resp = await handleDeleteEventFunc(event, nick);

        if (resp.ok) {
            onClose();
        }
    };

    const sendToDiscord = async () => {
        return await sendToDiscordFunc(event, nick, { ...event, nick: nick });
    };

    const updateScrollState = () => {
        if (!scrollRef.current) return;

        const el = scrollRef.current;
        setCanScrollUp(el.scrollTop > 0)
        setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight)
    };

    const handleLoadDefaultMessage = async () => {
        console.log("Loading default message from localStorage");
        const defaultMsg = localStorage.getItem("defaultMessage") || "";
        setEvent(e => ({ ...e, message: defaultMsg }))
    }

    const isFilledAll = event.event_at && event.type && event.commander;

    return (
        <Dialog
            open={show}
            onOpenChange={(open) => { if (!open) onClose(); }}
            onFocus={updateScrollState}
            onResize={updateScrollState}
            className={twMerge(``, className)}
            {...props}
        >
            <DialogContent
                className="p-0 rounded-4xl max-md:rounded-r-4xl max-h-[80vh] overflow-y-auto flex items-start gap-0 bg-gray-800/70 border-none w-fit sm:max-w-none"
                showCloseButton={false}
                ref={scrollRefCallback}
                onScroll={updateScrollState}
                onResize={updateScrollState}
            >
                {/* LEFT panel - natural height */}
                <div ref={(node) => setLeftRef(node)} className="p-4 rounded-l-4xl max-md:rounded-r-4xl w-80 text-md/6 ">
                    <DialogTitle className="text-lg font-medium mb-2">{isEditEvent ? "Upravit událost" : "Vytvořit událost"}</DialogTitle>
                    <label className="block mb-2">
                        Datum a čas:
                        <Input
                            type="datetime-local"
                            value={format(event.event_at, "yyyy-MM-dd'T'HH:mm:ss")}
                            onChange={(e) =>
                                setEvent({ ...event, event_at: e.target.value })
                            }
                            className="w-full text-sm px-3 py-1.5 rounded-full bg-gray-700 text-white" />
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


                    <div className="block mb-2">
                        <Label>Týmy:</Label>
                        <MultiSelect
                            defaultValues={[
                                "a",
                                "b",
                            ]}
                        >
                            <MultiSelectTrigger className="w-full">
                                <MultiSelectValue overflowBehavior="wrap-when-open" />
                            </MultiSelectTrigger>
                            <MultiSelectContent className="w-full z-2220">
                                <MultiSelectGroup>
                                    <MultiSelectItem value="a">jest a</MultiSelectItem>
                                    <MultiSelectItem value="b">jest b</MultiSelectItem>
                                    <MultiSelectItem value="c">jest c</MultiSelectItem>
                                </MultiSelectGroup>
                            </MultiSelectContent>
                        </MultiSelect>
                    </div>

                    {/* Team Selection
                        <label className="block mb-2">
                            Týmy:
                            <div className="w-full px-0">
                                <div className="mx-auto w-full max-w-md">
                                    <div className="space-y-1 max-h-32 overflow-y-auto bg-gray-700/50 rounded-lg p-3 border border-gray-600">
                                        {teams.data && teams.data.length > 0 ? (
                                            teams.data.map((team) => (
                                                <div
                                                    key={team.id}
                                                    className="flex items-center gap-3 cursor-pointer hover:bg-gray-600/50 p-2 rounded transition-colors"
                                                    onClick={() => {
                                                        const selectedTeams = event.selectedTeams || [];
                                                        const isSelected = selectedTeams.some(t => t.id === team.id);

                                                        if (isSelected) {
                                                            // Remove team
                                                            const newSelectedTeams = selectedTeams.filter(t => t.id !== team.id);
                                                            setEvent({
                                                                ...event,
                                                                selectedTeams: newSelectedTeams,
                                                                team: newSelectedTeams.length > 0 ? newSelectedTeams[0].id : null
                                                            });
                                                        } else {
                                                            // Add team
                                                            const newSelectedTeams = [...selectedTeams, team];
                                                            setEvent({
                                                                ...event,
                                                                selectedTeams: newSelectedTeams,
                                                                team: team.id // For backward compatibility, set first team as main team
                                                            });
                                                        }
                                                    }}
                                                >
                                                    <Checkbox
                                                        checked={event.selectedTeams?.some(t => t.id === team.id) || false}
                                                        onChange={() => { }} // Handled by parent div onClick
                                                        className="group block size-4 rounded border bg-white data-checked:bg-blue-500"
                                                    >
                                                        <CheckCircleIcon className="opacity-0 group-data-checked:opacity-100 size-4 fill-white" />
                                                    </Checkbox>
                                                    <div
                                                        className="w-5 h-5 rounded-full border-2 border-gray-400 flex-shrink-0"
                                                        style={{ backgroundColor: team.color }}
                                                    />
                                                    <span className="text-white text-sm font-medium">{team.name}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-gray-400 text-sm text-center py-4">
                                                <UserGroupIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                                No teams available
                                            </div>
                                        )}
                                    </div>
                                    {event.selectedTeams && event.selectedTeams.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            <span className="text-xs text-gray-400">Selected:</span>
                                            {event.selectedTeams.map((team, index) => (
                                                <span
                                                    key={team.id}
                                                    className="inline-flex items-center gap-1 px-2 py-1 bg-gray-600 rounded-full text-xs text-white"
                                                >
                                                    <div
                                                        className="w-3 h-3 rounded-full"
                                                        style={{ backgroundColor: team.color }}
                                                    />
                                                    {team.name}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </label> */}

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
                            <div className="flex flex-col">
                                <MarkdownEditor
                                    vars={varsMarkdown}
                                    markdown={event.message || ""}
                                    setMarkdown={(md) => setEvent(e => ({ ...e, message: md }))}
                                />

                                <div className="cursor-pointer mt-2">
                                    <div onClick={handleLoadDefaultMessage} className="place-self-center max-w-xs text-center rounded-full px-3 py-1.5 bg-green-600 hover:bg-green-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Load default message</div>
                                </div>
                            </div>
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

                        <div className="flex flex-col justify-between gap-2 mb-2">
                            <Button
                                onClick={() => handleUpdateEvent(event, nick)}
                                className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded-full flex-1"
                            >
                                Update
                            </Button>

                            <Button
                                onClick={() => handleDeleteEvent(event, nick)}
                                className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-full flex-1"
                            >
                                Delete
                            </Button>
                            <Button
                                disabled={!!(event.discord_url)}
                                onClick={() => { sendToDiscord() }}
                                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-full flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Send to Discord
                            </Button>
                        </div>
                    </div>
                </div>

                {/* RIGHT panel - locked to left panel height */}
                <div
                    className="hidden md:flex flex-col bg-gray-700 rounded-r-4xl overflow-y-hidden"
                    style={{ height: leftHeight }}
                >
                    <div className="flex-1 overflow-auto">
                        <CollapsibleHorizontal title="Zpráva">
                            <MarkdownEditor
                                vars={varsMarkdown}
                                markdown={event.message || ""}
                                setMarkdown={(md) => setEvent(e => ({ ...e, message: md }))}
                            />

                            <div className="cursor-pointer mt-2">
                                <div onClick={handleLoadDefaultMessage} className="place-self-center max-w-xs text-center rounded-full px-3 py-1.5 bg-green-600 hover:bg-green-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Load default message</div>
                            </div>
                        </CollapsibleHorizontal>
                    </div>
                </div>

                <div className="*:absolute *:flex *:flex-row *:justify-center *:items-center *:h-[10%] *:w-80 *:from-blue-800 *:to-transparent *:left-1/2 *:-translate-x-1/2 *:z-10">
                    {/* Up arrow */}
                    {canScrollUp && (
                        <div
                            className="top-0 bg-gradient-to-b"
                            onClick={() => {
                                if (!scrollRef.current) return;
                                scrollRef.current.scrollBy({ top: -300, behavior: 'smooth' });
                                updateScrollState();
                            }}
                        >
                            <ChevronUpIcon className="w-6 h-6 text-gray-300 animate-bounce" />
                        </div>
                    )}

                    {/* Down arrow */}
                    {canScrollDown && (
                        <div
                            className="bottom-0 bg-gradient-to-t"
                            onClick={() => {
                                if (!scrollRef.current) return;
                                scrollRef.current.scrollBy({ top: 300, behavior: 'smooth' });
                                updateScrollState();
                            }}
                        >
                            <ChevronDownIcon className="w-6 h-6 text-gray-300 animate-bounce" />
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog >
    );
}