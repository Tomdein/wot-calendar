import { useRef, useState, useEffect } from "react";
import { twMerge } from 'tailwind-merge';
import { useSelector } from "react-redux";
import { format } from "date-fns";
import { ChevronDownIcon, ChevronUpIcon, ChevronUpDownIcon, CheckIcon } from '@heroicons/react/24/solid'
import { Collapsible as CollapsibleTsx, CollapsibleTrigger as CollapsibleTriggerTsx, CollapsibleContent as CollapsibleContentTsx } from "./Collapsible.tsx";
import Collapsible from "./Collapsible";
import CollapsibleHorizontal from "./CollapsibleHorizontal";
import MarkdownEditor from "./MarkdownEditor";

import {
    MultiSelect,
    MultiSelectContent,
    MultiSelectGroup,
    MultiSelectItem,
    MultiSelectTrigger,
    MultiSelectValue,
} from "@/components/ui/multi-select";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

import {
    handleCreateEvent as handleCreateEventFunc,
    handleUpdateEvent as handleUpdateEventFunc,
    handleDeleteEvent as handleDeleteEventFunc,
    sendToDiscord as sendToDiscordFunc
} from "../utils/handlersDiscord";

const eventTypesConst = [
    {
        value: 1,
        label: "Šarvátky (SH10)",
    },
    {
        value: 2,
        label: "Šarvátky (SH8)",
    },
    {
        value: 3,
        label: "Ofenzívy",
    },
]

export default function EventModal({ show, onClose, isEditEvent, event, setEvent, eventTypes, teams = [], className = "", ...props }) {
    const nick = useSelector(state => state.auth.nick);
    const [createFormSendToDiscord, setCreateFormSendToDiscord] = useState(true);
    const [openSelectEventType, setOpenSelectEventType] = useState(false);
    const [valueSelectEventType, setValueSelectEventType] = useState(null);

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
            {...props}
        >
            <DialogContent
                className={twMerge(`EventModal p-0 rounded-4xl max-md:rounded-r-4xl max-h-[80vh] overflow-y-auto flex items-start gap-0 border-none w-fit sm:max-w-none`, className)}
                showCloseButton={false}
                ref={scrollRefCallback}
                onScroll={updateScrollState}
                onResize={updateScrollState}
            >
                {/* LEFT panel - natural height */}
                <div ref={(node) => setLeftRef(node)} className="EventModalLeftPanel p-4 flex flex-col flex-none gap-2 rounded-l-4xl max-md:rounded-r-4xl w-70 text-md/6 text-primary-foreground">
                    <DialogTitle className="EventModalTitle text-lg font-medium mb-2">{isEditEvent ? "Upravit událost" : "Vytvořit událost"}</DialogTitle>
                    <Label className="EventModalDateTime text-sm">
                        Datum a čas:
                        <Input
                            type="datetime-local"
                            value={format(event.event_at, "yyyy-MM-dd'T'HH:mm:ss")}
                            onChange={(e) =>
                                setEvent({ ...event, event_at: e.target.value })
                            }
                            className="w-full text-sm px-3 py-1.5 rounded-full bg-primary hover:bg-secondary border-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]" />
                    </Label>

                    <Label className="EventModalType text-sm">
                        Událost:
                        <Popover
                            open={openSelectEventType}
                            onOpenChange={setOpenSelectEventType}
                        >
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openSelectEventType}
                                    className="w-full justify-between bg-primary rounded-full border-none px-3.5 py-1.5 text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] data-[state=open]:border-ring data-[state=open]:ring-ring/50 data-[state=open]:ring-[3px]"
                                >
                                    {valueSelectEventType
                                        ? eventTypesConst.find((eventType) => eventType.value === valueSelectEventType)?.label
                                        : "Select event type..."}
                                    <ChevronUpDownIcon className="opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="EventModalPopover w-full p-0 border-none bg-transparent">
                                <Command className="EventModalPopover bg-primary border-none">
                                    <CommandInput placeholder="Search event type..." className="h-9" />
                                    <CommandList>
                                        <CommandEmpty>No event type found.</CommandEmpty>
                                        <CommandGroup>
                                            {eventTypesConst.map((eventType) => (
                                                <CommandItem
                                                    className="EventModalPopover"
                                                    key={eventType.value}
                                                    value={String(eventType.value)}
                                                    // onSelect={setValueSelectEventType}
                                                    onSelect={(currentValue) => {
                                                        setValueSelectEventType(Number(currentValue) === valueSelectEventType ? null : Number(currentValue))
                                                        setOpenSelectEventType(false)
                                                    }}
                                                >
                                                    {eventType.label}
                                                    <CheckIcon
                                                        className={twMerge(
                                                            "ml-auto",
                                                            valueSelectEventType === eventType.value ? "opacity-100" : "opacity-0"
                                                        )}
                                                    />
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </Label>

                    <Label className="EventModalCommander text-sm">
                        Velitel:
                        <Input
                            type="text"
                            value={event.commander}
                            onChange={(e) =>
                                setEvent({ ...event, commander: e.target.value })
                            }
                            className="w-full text-sm px-3.5 py-1.5 rounded-full bg-primary hover:bg-secondary border-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
                        />
                    </Label>

                    <div className="EventModalTeams text-sm">
                        <Label>Týmy:</Label>
                        <MultiSelect
                            defaultValues={[
                                "a",
                                "b",
                            ]}
                        >
                            <MultiSelectTrigger className="w-full bg-primary border-none rounded-full focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]">
                                <MultiSelectValue placeholder="Vyber týmy..." overflowBehavior="wrap-when-open" />
                            </MultiSelectTrigger>
                            <MultiSelectContent className="w-full rounded-2xl">
                                <MultiSelectGroup className="border-none">
                                    <MultiSelectItem value="a" className=" ">jest a</MultiSelectItem>
                                    <MultiSelectItem value="b" className=" ">jest b</MultiSelectItem>
                                    <MultiSelectItem value="c" className=" ">jest c</MultiSelectItem>
                                </MultiSelectGroup>
                            </MultiSelectContent>
                        </MultiSelect>
                    </div>

                    <div className={`${(!isFilledAll ? "mb-2" : "max-md:mb-2 mb-8")} text-sm flex flex-row gap-2`}>
                        <Switch
                            id="create-form-send-to-discord"
                            className="data-[state=checked]:bg-blue-500 data-[state=unchecked]:bg-primary"
                            checked={createFormSendToDiscord}
                            onCheckedChange={setCreateFormSendToDiscord}
                        />
                        <Label className="flex flex-col justify-center" htmlFor="create-form-send-to-discord">
                            Odeslat na Discord
                        </Label>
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
                                    <div onClick={handleLoadDefaultMessage} className="place-self-center max-w-xs text-center rounded-full px-3 py-1.5 bg-green-600 hover:bg-green-700 text-sm/6 font-semibold shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Load default message</div>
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
                        <div className="text-sm">
                            <div className="text-xs text-gray-300 italic">Vytvořil: {event.created_by}</div>
                        </div>

                        <div className="text-sm">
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
                    className="EventModalRightPanel hidden md:flex flex-col bg-primary rounded-r-4xl overflow-y-hidden"
                    style={{ height: leftHeight }}
                >
                    <CollapsibleTsx direction="right">
                        <CollapsibleTriggerTsx title="Zpráva">
                        </CollapsibleTriggerTsx>
                        <CollapsibleContentTsx className="overflow-y-scroll data-[state=closed]:animate-slideLeft data-[state=open]:animate-slideRight">
                            <MarkdownEditor
                                vars={varsMarkdown}
                                markdown={event.message || ""}
                                setMarkdown={(md) => setEvent(e => ({ ...e, message: md }))}
                            />
                        </CollapsibleContentTsx>
                    </CollapsibleTsx>
                    {/* <CollapsibleHorizontal title="Zpráva">
                            <MarkdownEditor
                                vars={varsMarkdown}
                                markdown={event.message || ""}
                                setMarkdown={(md) => setEvent(e => ({ ...e, message: md }))}
                            />

                            <div className="cursor-pointer mt-2">
                                <div onClick={handleLoadDefaultMessage} className="place-self-center max-w-xs text-center rounded-full px-3 py-1.5 bg-green-600 hover:bg-green-700 text-sm/6 font-semibold shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Load default message</div>
                            </div>
                        </CollapsibleHorizontal> */}
                </div>

                <div className="EventModalScrollArrows *:absolute *:flex *:flex-row *:justify-center *:items-center *:h-[10%] *:w-80 *:from-blue-800 *:to-transparent *:left-1/2 *:-translate-x-1/2 *:z-10">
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
