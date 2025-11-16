import { useRef, useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";

// Redux
import { selectNick } from "../nick/authSlice";
import { selectIsNewEvent, selectShowEventModal, showEventModalReducer, showMessageModalReducer } from "@/store/modals-slice.tsx";
import { selectEventEditWithDate, setEventEditReducerWithDate } from "@/components/event/eventEditSlice.tsx";
import { useGetEventTypesQuery, useGetEventEditQuery, useGetTeamsQuery } from "@/store/api";

import type { EventType } from "@/components/event/event-type.tsx";

import { format } from "date-fns";
import { cn } from "@/lib/utils.ts";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkEmoji from 'remark-emoji';
import { remarkTemplates } from "@/utils/remarkTemplates";

import { flattenEventVars } from "@/components/MessageModal.tsx";

import { MultiSelect, MultiSelectContent, MultiSelectGroup, MultiSelectItem, MultiSelectTrigger, MultiSelectValue } from "@/components/ui/multi-select.tsx";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog.tsx";
import { Switch } from "@/components/ui/switch.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command.tsx";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover.tsx";

import { ChevronDownIcon, ChevronUpIcon, ChevronUpDownIcon, CheckIcon } from '@heroicons/react/24/solid'

import {
    handleCreateEvent as handleCreateEventFunc,
    handleUpdateEvent as handleUpdateEventFunc,
    handleDeleteEvent as handleDeleteEventFunc,
    sendToDiscord as sendToDiscordFunc
} from "@/utils/handlersDiscord.ts";

type EventModalProps = React.HTMLAttributes<HTMLDivElement>;

export default function EventModal(props: EventModalProps) {
    const { className, ...eventModalProps } = props;

    const dispatch = useAppDispatch();

    const nick = useAppSelector(selectNick);
    const [event, setEvent] = [useAppSelector(selectEventEditWithDate), (ev: EventType) => dispatch(setEventEditReducerWithDate(ev))];
    const { data: eventTypes = [], error: eventTypesError, isLoading: eventTypesLoading } = useGetEventTypesQuery();
    const { data: teams = [], error: teamsError, isLoading: teamsLoading } = useGetTeamsQuery();
    const { data: eventCreatedEdit, error: eventCreatedEditError, isLoading: eventCreatedEditLoading } = useGetEventEditQuery({ id: event.created_eventEdit_id || -1 });
    const { data: eventLastEdit, error: eventLastEditError, isLoading: eventLastEditLoading } = useGetEventEditQuery({ id: event.last_modified_eventEdit_id || -1 });

    const [open, setOpen] = [useAppSelector(selectShowEventModal), (open: boolean) => dispatch(showEventModalReducer(open))];
    const isNewEvent = useAppSelector(selectIsNewEvent);

    const [createFormSendToDiscord, setCreateFormSendToDiscord] = useState(true);
    const [openSelectEventType, setOpenSelectEventType] = useState(false);
    const [valueSelectEventType, setValueSelectEventType] = useState<number | null>(null);
    const setShowMessageModal = (open: boolean) => dispatch(showMessageModalReducer(open));

    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollUp, setCanScrollUp] = useState(false)
    const [canScrollDown, setCanScrollDown] = useState(false)

    const varsMarkdown = {
        ...flattenEventVars(event, teams),
        nick: nick,
    };

    useEffect(() => {
        updateScrollState();
    }, [open]);

    const scrollRefCallback = (node: HTMLDivElement) => {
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
        setOpen(false);
    }

    // Update event (PUT or PATCH request to your API)
    const handleUpdateEvent = async (event: EventType, nick: string) => {
        const resp = await handleUpdateEventFunc(event, nick);

        if (resp?.ok) {
            setOpen(false);
        }
    };

    // Delete event with confirmation
    const handleDeleteEvent = async (event: EventType, nick: string) => {
        const resp = await handleDeleteEventFunc(event, nick);

        if (resp?.ok) {
            setOpen(false);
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

    const isFilledAll = event.event_at && event.type_id && event.teams.length > 0;

    return (
        <Dialog
            open={open}
            onOpenChange={setOpen}
            onFocus={updateScrollState}
            onResize={updateScrollState}
            {...eventModalProps}
        >
            <DialogContent
                className={cn(`!bg-background p-4 rounded border-none max-h-[80vh] overflow-y-auto flex flex-col items-stretch gap-2 w-fit sm:max-w-none`, className)}
                ref={scrollRefCallback}
                onScroll={updateScrollState}
                onResize={updateScrollState}
            >
                <DialogTitle className="text-lg font-medium mb-2">{isNewEvent ? "Vytvořit událost" : "Upravit událost"}</DialogTitle>
                <Label htmlFor="event-datetime" className="text-sm">Datum a čas:</Label>
                <Input
                    id="event-datetime"
                    type="datetime-local"
                    value={format(event.event_at, "yyyy-MM-dd'T'HH:mm:ss")}
                    onChange={(e) =>
                        setEvent({ ...event, event_at: new Date(e.target.value) })
                    }
                    className="text-sm px-3 py-1.5 rounded !bg-primary hover:bg-secondary border-none focus-visible:ring-ring" />

                <Label htmlFor="event-type" className="text-sm">Událost:</Label>
                <Popover
                    open={openSelectEventType}
                    onOpenChange={setOpenSelectEventType}
                >
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={openSelectEventType}
                            className="justify-between !bg-primary rounded border-none px-3.5 py-1.5 text-sm focus-visible:ring-ring data-[state=open]:ring-ring"
                        >
                            {valueSelectEventType
                                ? eventTypes.find((eventType) => eventType.id === valueSelectEventType)?.name
                                : "Select event type..."}
                            <ChevronUpDownIcon className="opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="p-0 border-none bg-transparent">
                        <Command className="bg-primary border-none">
                            <CommandInput placeholder="Search event type..." className="h-9" />
                            <CommandList>
                                <CommandEmpty>No event type found.</CommandEmpty>
                                <CommandGroup>
                                    {eventTypes.map((eventType) => (
                                        <CommandItem
                                            key={eventType.id}
                                            value={String(eventType.id)}
                                            // onSelect={setValueSelectEventType}
                                            onSelect={(currentValue) => {
                                                setValueSelectEventType(Number(currentValue) === valueSelectEventType ? null : Number(currentValue))
                                                setOpenSelectEventType(false)
                                                setEvent({ ...event, type_id: Number(currentValue) })
                                            }}
                                        >
                                            {eventType.name}
                                            <CheckIcon
                                                className={cn(
                                                    "ml-auto",
                                                    valueSelectEventType === eventType.id ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>

                <Label htmlFor="event-teams" className="text-sm mb-1">Týmy:</Label>
                <MultiSelect
                    defaultValues={[
                        ...event.teams.map(team => team.commander || teams.find(t => t.id === team.id)?.name.toString() || "")
                    ]}
                    onValuesChange={(values) => {
                        const selectedTeams = teams.filter(team => values.includes(team.name.toString())).map(team => ({ id: team.id }));
                        setEvent({ ...event, teams: selectedTeams });
                    }}

                >
                    <MultiSelectTrigger className="w-full !bg-primary border-none rounded focus-visible:!ring-ring">
                        <MultiSelectValue placeholder="Vyber týmy..." overflowBehavior="wrap-when-open" />
                    </MultiSelectTrigger>
                    <MultiSelectContent className="w-full rounded">
                        <MultiSelectGroup className="border-none">
                            {teams.map(team => (
                                <MultiSelectItem value={team.name.toString()}>
                                    {team.name}
                                </MultiSelectItem>
                            ))}
                        </MultiSelectGroup>
                    </MultiSelectContent>
                </MultiSelect>

                {/* Preview Panel */}
                <Label className="text-sm mb-1">Náhled zprávy:</Label>
                <div className={`group ${(!isFilledAll ? "mb-4" : "mb-10")}`}>
                    <div className={`
                        flex-1 mb-2 p-4
                        bg-primary rounded border border-primary
                        overflow-y-auto overscroll-y-auto scrollbar-hidden
                        relative
                        after:content-[''] after:absolute after:inset-0
                        group-[:has([data-state=checked])]:after:pointer-events-none
                        group-[:has([data-state=unchecked])]:after:[background:repeating-linear-gradient(-45deg,rgba(0,0,0,0.3),rgba(0,0,0,0.3)_12px,rgba(128,0,0,0.3)_15px,rgba(128,0,0,0.3)_18px)]
                        `}>
                        <div className="prose prose-invert max-w-none max-h-40">
                            <ReactMarkdown
                                remarkPlugins={[
                                    [remarkTemplates, varsMarkdown],
                                    remarkGfm,
                                    remarkEmoji,
                                ]}
                            >
                                {event.discord.message || ""}
                            </ReactMarkdown>
                        </div>
                    </div>


                    <div className={`${(!isFilledAll ? "mb-2" : "max-md:mb-2 mb-8")} text-sm flex flex-row gap-2`}>
                        <Switch
                            id="create-form-send-to-discord"
                            className="data-[state=checked]:!bg-blue-accent data-[state=unchecked]:bg-secondary *:bg-primary-foreground *:dark:bg-primary-foreground focus-visible:!ring-ring"
                            checked={createFormSendToDiscord}
                            onCheckedChange={setCreateFormSendToDiscord}
                        />
                        <Label htmlFor="create-form-send-to-discord" className="flex flex-col justify-center">
                            Odeslat na Discord
                        </Label>
                    </div>

                    <Button onClick={() => setShowMessageModal(true)} className="px-3 py-2 w-full rounded bg-blue hover:bg-blue-accent text-foreground shadow-inner shadow-white/10">Edituj zprávu</Button>
                </div>

                {!isFilledAll && (
                    <div className="text-xs text-red-accent italic mb-2">
                        *Vyplň všechna pole
                    </div>
                )}

                <div hidden={!isNewEvent} >
                    <Button
                        disabled={!isFilledAll}
                        onClick={handleCreateEvent}
                        className="px-3 py-2 bg-green hover:bg-green-accent rounded w-full text-foreground shadow-inner shadow-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Create
                    </Button>

                </div>

                <div hidden={isNewEvent} >
                    <div className="text-sm">
                        {eventCreatedEditLoading ? (
                            <div className="text-xs text-secondary-foreground italic">Vytvořil: Načítání...</div>
                        ) : eventCreatedEditError ? (
                            <div className="text-xs text-secondary-foreground italic">Vytvořil: Chyba</div>
                        ) : (
                            <div className="text-xs text-secondary-foreground italic">Vytvořil: {eventCreatedEdit?.edited_by || "--"}</div>
                        )}
                    </div>

                    <div className="text-sm">
                        {eventLastEditLoading ? (
                            <div className="text-xs text-secondary-foreground italic">Naposledy upravil: Načítání...</div>
                        ) : eventLastEditError ? (
                            <div className="text-xs text-secondary-foreground italic">Naposledy upravil: Chyba</div>
                        ) : (
                            <div className="text-xs text-secondary-foreground italic">Naposledy upravil: {eventLastEdit?.edited_by || "--"}</div>
                        )}
                    </div>

                    <div className="flex flex-col mt-2 justify-between gap-2 mb-2">
                        <Button
                            onClick={() => handleUpdateEvent(event, nick)}
                            className="px-3 py-2 bg-blue hover:bg-blue-accent rounded flex-1 text-foreground shadow-inner shadow-white/10"
                        >
                            Update
                        </Button>

                        <Button
                            onClick={() => handleDeleteEvent(event, nick)}
                            className="px-3 py-2 bg-red hover:bg-red-accent rounded flex-1 text-foreground shadow-inner shadow-white/10"
                        >
                            Delete
                        </Button>
                        <Button
                            disabled={!!(event.discord)}
                            onClick={() => { sendToDiscord() }}
                            className="px-3 py-2 bg-discord hover:bg-discord-accent rounded flex-1 text-foreground shadow-inner shadow-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Send to Discord
                        </Button>
                    </div>
                </div>

                <div className="*:absolute *:flex *:flex-row *:justify-center *:items-center *:h-[10%] *:w-80 *:from-blue *:to-transparent *:left-1/2 *:-translate-x-1/2 *:z-10">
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
                            <ChevronUpIcon className="w-6 h-6 text-secondary-foreground animate-bounce" />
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
                            <ChevronDownIcon className="w-6 h-6 text-secondary-foreground animate-bounce" />
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog >
    );
}
