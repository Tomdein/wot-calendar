import React, { useState, useRef, useEffect } from "react";
import defaultTheme from 'tailwindcss/defaultTheme'
import { cn } from "@/lib/utils.ts";

import { format, isBefore, isToday, isThisWeek, addDays } from "date-fns";
import { cs } from "date-fns/locale";

// Redux
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { showEventModalReducer, setIsNewEventReducer } from "@/store/modals-slice.tsx";
import { setEventEditReducerWithDate, setEventEditDateReducer } from "@/components/event/eventEditSlice.tsx";

import { handleDeleteEvent } from "@/utils/handlersDiscord"

import { toast } from "sonner";
import { FaDiscord } from "react-icons/fa";
import { Plus, SquarePen, Trash2 } from "lucide-react"


import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "@/components/ui/context-menu.tsx";

import type { EventType, EventTypesType } from "@/components/event/event-type.tsx";
import type { TeamType } from "@/components/teams/team-type.tsx";

import { RibbonContainer, RibbonContent, CornerRibbon } from "@/components/Ribbon";

const eventTypes: EventTypesType[] = [
  {
    "id": 0,
    "name": "Unknown",
    "name_short": "--",
    "color": "#FFFFFF",
    "image_url": "emblem_195x195.png"
  },
  {
    "id": 1,
    "name": "Šarvátky (SH10)",
    "name_short": "SH10",
    "color": "#FF00FF",
    "image_url": "/bg-advances.png"
  },
  {
    "id": 2,
    "name": "Šarvátky (SH8)",
    "name_short": "SH8",
    "color": "#FFFF00",
    "image_url": "/bg-advances.png"
  },
  {
    "id": 3,
    "name": "Ofenzívy",
    "name_short": "Of",
    "color": "#00FFFF",
    "image_url": "/bg-stronghold.jpg"
  }
];

const teams: TeamType[] = [
  {
    id: 1,
    name: "Team A",
    color: "#FF0000"
  },
  {
    id: 2,
    name: "Team B",
    color: "#00FF00"
  },
  {
    id: 3,
    name: "Team C",
    color: "#0000FF"
  }
];

function todo(message: string) {
  toast(message, {
    description: `This feature is coming soon!`,
    duration: 3000,
    classNames: {
      title: "!text-destructive !text-center",
      description: "!text-destructive/90 !text-center",
      content: "grow",
    },
  }
  );
}

function isNowBeforeEventMidnight(date: Date): boolean {
  const date_end = new Date(date);
  date_end.setHours(23, 59, 59, 999);
  return new Date() < date_end;
}

type EventCardBaseProps = { date: Date, orientation?: "vertical" | "horizontal", imgPos?: "centered" | "uncentered", colorEventName?: boolean };
type EventCardProps = EventCardBaseProps & { events: Array<EventType>, index: number } & React.HTMLAttributes<HTMLDivElement>;

export default function EventCard(props: EventCardProps) {
  const { date, orientation = "horizontal", imgPos = "centered", colorEventName = true, events, className, style, index, ...propsEventCard } = props;
  const evCardViewProps: EventCardViewProps = {
    orientation: orientation,
    imgPos: imgPos,
    colorEventName: colorEventName,
    date: date,
    events: events,
  };

  const dispatch = useAppDispatch();

  const dateEndDay = new Date(date);
  dateEndDay.setHours(23, 59, 59, 999);
  const colorBorder = isToday(date) ? "var(--color-green)" : isThisWeek(date, { weekStartsOn: 1 }) ? "var(--color-blue)" : "var(--color-secondary)";
  const colorBorderAccent = isToday(date) ? "var(--color-green-accent)" : isThisWeek(date, { weekStartsOn: 1 }) ? "var(--color-blue-accent)" : "var(--color-tertiary)";
  const filter = isBefore(dateEndDay, new Date()) && !isToday(date) ? "grayscale(40%) brightness(80%)" : "none";

  return (
    <div
      data-slot="event-card-container"
      className={cn(`
        relative min-w-25
        inline-flex flex-col gap-2
        items-start
        bg-background border-2 border-(--ev-border) rounded
        z-(--col-index)
        hover:z-10 hover:scale-110 hover:bg-primary hover:border-(--ev-border-accent)
        focus-within:z-10 focus-within:scale-110 focus-within:bg-primary focus-within:border-(--ev-border-accent)
        transition-all duration-200 ease-in-out
      `, className)}
      style={{
        ["--ev-border" as string]: colorBorder,
        ["--ev-border-accent" as string]: colorBorderAccent,
        ["--col-index" as string]: index,
        filter: filter,
        ...style
      }}
      {...propsEventCard}
    >
      <span className="pl-2 py-2 text-sm font-semibold text-primary-foreground">{format(date, "doM", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</span>
      {isNowBeforeEventMidnight(date) && <Plus className="
      absolute h-4 w-4 top-2 right-2
      text-green hover:text-green-accent
      cursor-pointer pointer-events-auto"
        onClick={() => {
          dispatch(setEventEditDateReducer({ event_at: date.toISOString(), event_to: null }));
          dispatch(setIsNewEventReducer(true));
          dispatch(showEventModalReducer(true));
        }}
      />}
      <EventCardView {...evCardViewProps} />
    </div>
  );
}

type EventCardViewProps = EventCardBaseProps & { events?: Array<EventType> };

export function EventCardView(props: EventCardViewProps) {
  const { orientation = "horizontal", imgPos = "centered", colorEventName = true, date, events: events, ...propsEvent } = props;

  const nick = useAppSelector((state) => state.auth.nick);

  // const cachedValue = useMemo(calculateValue, dependencies)
  // const cachedValue = useMemo(calculateValue, date)
  const itemsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const ribbonsRef = useRef<Array<HTMLDivElement | null>>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [ribbonFocused, setRibbonFocused] = useState(false);
  const [looseFocus, setLooseFocus] = useState(false);

  // Focus first element immediately when mounted
  useEffect(() => {
    if (itemsRef.current[0]) {
      itemsRef.current[0].focus();
    }
  }, []);

  useEffect(() => {
    if (looseFocus) {
      if (ribbonFocused) {
        ribbonsRef.current[currentIndex]?.blur();
      }
      else {
        itemsRef.current[currentIndex]?.blur();
      }
      setLooseFocus(false);
    }
  }, [looseFocus]);

  // Focus the new element when index changes
  useEffect(() => {
    if (!!ribbonFocused) {
      ribbonsRef.current[currentIndex]?.focus();
    }
    else {
      itemsRef.current[currentIndex]?.focus();
    }
  }, [currentIndex]);

  // Focus the ribbon when ribbon is focused
  useEffect(() => {
    if (!!ribbonFocused) {
      ribbonsRef.current[currentIndex]?.focus();
    }
    else {
      itemsRef.current[currentIndex]?.focus();
    }
  }, [ribbonFocused]);

  const dispatch = useAppDispatch();

  function recalculateDates(ev: EventType): { event_at: Date, event_to: Date | null } {
    const new_date_at = new Date(date);
    const date_at = new Date(ev.event_at);
    const date_to = ev.event_to ? new Date(ev.event_to) : null;
    new_date_at.setHours(date_at.getHours(), date_at.getMinutes(), 0, 0);

    var new_date_to = null;
    if (date_to && date_to < new_date_at) {
      new_date_to = addDays(date_to, new_date_at.getDate() - date_at.getDate());
    }

    return { event_at: new_date_at, event_to: new_date_to };
  }

  function openCreateEventModal(ev: EventType) {
    dispatch(setEventEditReducerWithDate({ ...ev, ...recalculateDates(ev) }));
    dispatch(setIsNewEventReducer(true));
    dispatch(showEventModalReducer(true));
  }

  function openEditEventModal(ev: EventType) {
    dispatch(setEventEditReducerWithDate({ ...ev, ...recalculateDates(ev) }));
    dispatch(setIsNewEventReducer(false));
    dispatch(showEventModalReducer(true));
  }

  function deleteEvent(event: EventType) {
    handleDeleteEvent(event, nick);
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (orientation === "horizontal") {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setCurrentIndex((prev) => (prev - 1 + itemsRef.current.length) % itemsRef.current.length);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCurrentIndex((prev) => (prev + 1) % itemsRef.current.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setRibbonFocused(true);
      } else if (e.key === "Home") {
        e.preventDefault();
        setCurrentIndex(itemsRef.current.length - 1);
      } else if (e.key === "End") {
        e.preventDefault();
        setCurrentIndex(0);
      }
    } else if (orientation === "vertical") {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setCurrentIndex((prev) => (prev + 1) % itemsRef.current.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setCurrentIndex((prev) => (prev - 1 + itemsRef.current.length) % itemsRef.current.length);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setRibbonFocused(true);
      } else if (e.key === "Home") {
        e.preventDefault();
        setCurrentIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setCurrentIndex(itemsRef.current.length - 1);
      }
    }

    if (e.key === "Escape") {
      e.preventDefault();
      if (!!ribbonFocused) {
        ribbonsRef.current[currentIndex]?.blur();
      } else {
        itemsRef.current[currentIndex]?.blur();
      }
    } else if (e.key === "Enter" || e.key === "Space") {
      e.preventDefault();
      todo("Event details opening is not implemented yet.");
    }
  };

  const handleKeyDownRibbon = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (orientation === "horizontal") {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setRibbonFocused(false);
      }
    } else if (orientation === "vertical") {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setRibbonFocused(false);
      }
    }

    if (e.key === "Enter" || e.key === "Space") {
      e.preventDefault();
      todo("Ribbon details opening is not implemented yet.");
    }
  };

  const onOpen = (events: Array<EventType>) => {
    todo("Event details opening is not implemented yet.");

    // TODO: Implement modal or detailed view opening logic here
  }

  if (events === undefined || events === null || events.length === 0) {
    return (
      <div className="w-full min-h-25 px-2 text-xs text-secondary-foreground italic">
        No events
      </div>
    );
  }

  const N = Math.max(1, events.length);
  const sliceWidthPercent = 100 / N;

  return (
    <div
      data-slot="event-card"
      data-num-events={N}
      aria-label={`Events view with ${N} events`}
      className="relative w-full bg-primary rounded"
    >

      {/* slices - new stacking order [relative z-0] - */}
      <div
        data-slot="event-card-slices"
        data-num-events={N}
        className={`
          relative z-0
          flex ${orientation === "horizontal" ? "flex-row-reverse flex-wrap" : "flex-col"} gap-0
          w-full
      `}
      >
        {events.map((ev, i) => {
          // we use background-position to shift the image so slices look like pieces of the same image
          // compute background-position X as percentage: center each slice on its percent center
          const centerPercent = (i + 0.5) * sliceWidthPercent;
          // background-position expects "x% y%" string
          let bgPos = "";
          if (orientation === "vertical") {
            bgPos = `50% ${centerPercent}%`;
          } else {
            if (imgPos === "centered") {
              bgPos = `50% 50%`;
            } else {
              bgPos = `${centerPercent}% 50%`;
            }
          }

          const evType = eventTypes.find(et => et.id === ev.type_id) ?? { "name": "Event", "name_short": "Ev", "image_url": "emblem_195x195.png", "color": "#FF8904" }; // orange-400
          const filteredTeams = teams.filter(t => ev.teams.findIndex(evTeam => evTeam.id === t.id) !== -1);
          const evTeams = !filteredTeams || filteredTeams.length === 0 ? [{ id: 0, name: "Team", color: "#f00" }] : filteredTeams;

          const teamStripeBackground: string =
            "linear-gradient(45deg, " + evTeams.map((t, idx) => {
              const portion = 100 / evTeams.length;
              const start = idx * portion;
              const end = start + portion - 1;
              return `${t.color} ${start}%, ${t.color} ${end}%`;
            }).join(", ") +
            ")";

          return (
            <ContextMenu key={ev.id} onOpenChange={(open) => { if (!open) { setTimeout(() => setLooseFocus(true), 2); } }}>
              <ContextMenuTrigger
                style={{ ["--team-color" as string]: evType.color + "80" }}
                className="
                    min-w-9 w-full min-h-25 h-25 flex-1
                    hover:flex-2 focus-within:flex-2 data-[state=open]:flex-2
                    hover:scale-y-110 focus-within:scale-y-110 data-[state=open]:scale-y-110
                    hover:z-1 focus-within:z-1 data-[state=open]:z-1
                    transition-all duration-200 ease-out
                  ">
                <RibbonContainer asChild>
                  <button
                    type="button"
                    ref={(el) => { itemsRef.current[i] = el; return; }} // return needed as TS expects to return void
                    data-slot="event-card-slice"
                    data-event-id={ev.id}
                    data-slice-index={i}
                    data-team-ids={ev.teams.map(t => t.id).join(",")}
                    data-event-type-id={ev.type_id}
                    data-event-type-name={evType.name}
                    data-event-deleted={ev.deleted ? "true" : "false"}
                    tabIndex={i === currentIndex && !ribbonFocused ? 0 : -1}
                    aria-label={`Event ${ev.id} ${evType.name} ${ev.event_at}`}
                    onKeyDown={handleKeyDown}
                    onContextMenu={() => { setCurrentIndex(i); itemsRef.current[i]?.focus(); }}
                    onClick={() => onOpen([ev])}
                    className={`
                      size-full
                      group/slice pointer-events-auto cursor-pointer
                      ${orientation === "horizontal" ? "first:rounded-r last:rounded-l" : "first:rounded-t last:rounded-b"}
                      focus:outline-(--event-color-dull) focus:outline-2 focus:outline-offset-0
                      transition-[inherit] duration-[inherit] ease-[inherit]
                      `}
                    style={{ ["--event-color-dull" as string]: evType.color + "80" }}
                  >
                    <RibbonContent asChild>
                      <div
                        className={`
                          size-full bg-cover pointer-events-auto
                          rounded-[inherit]
                          relative [contain:layout]
                          before:bg-black/30
                          before:fixed before:inset-0 before:rounded-xs
                          before:transition-all before:duration-200 before:ease-in-out
                          hover:before:bg-black/15 group-focus/slice:before:bg-black/15
                          after:absolute after:inset-x-2/10 after:bottom-1/10
                          after:h-1/15 after:bg-(image:--team-color)
                          after:rounded-xs after:z-2
                          `}
                        role="img"
                        aria-label={`${evType.name} ${ev.event_at ?? ""}`}
                        style={{
                          backgroundImage: `url("${evType.image_url}")`,
                          backgroundPosition: bgPos,
                          ["--team-color" as string]: teamStripeBackground,
                          ["--event-color" as string]: evType.color,
                        }}
                      >
                        <div className={`mx-[2px] h-2/3 flex flex-col items-center justify-center absolute inset-0 overflow-hidden`}>
                          <span className={`${colorEventName ? 'text-(--event-color)/80' : ''} text-sm font-semibold group-focus/slice:text-lg group-hover/slice:text-lg transition-all duration-200 ease-in-out`}>{evType.name_short}</span>
                          <span className="text-sm font-semibold group-focus/slice:text-lg group-hover/slice:text-lg transition-all duration-200 ease-in-out">{format(new Date(ev.event_at), "HH:mm")}</span>
                          <span className="text-xs italic group-hover/slice:text-base transition-all duration-200 ease-in-out">{ev.teams[0]?.commander ?? ""}</span>
                        </div>
                      </div>
                    </RibbonContent>

                    <CornerRibbon
                      ref={(el) => { ribbonsRef.current[i] = el; return; }} // return needed as TS expects to return void
                      hidden={false}
                      tabIndex={i === currentIndex && !!ribbonFocused ? 0 : -1}
                      position="topRight"
                      withStripes
                      animate
                      className="focus:outline-(--team-color) focus:outline-2 focus:outline-offset-0"
                      classNameRibbon="fill-discord group-hover/ribbon:fill-discord-accent"
                      classNameStripe="fill-discord-dark group-hover/ribbon:fill-discord"
                      ribbonHeight={window.matchMedia(`(max-width: ${defaultTheme.screens.md})`).matches ? 21 : 15}
                      ribbonWidth={window.matchMedia(`(max-width: ${defaultTheme.screens.md})`).matches ? 80 : 50}
                      onKeyDown={handleKeyDownRibbon}
                    // onClick={() => window.open(event?.discord_url, "_blank")}
                    // onClick={() => window.open(event?.discord_url.replace("https://discord.com", "discord://"), "_blank")}
                    >
                      <div className="flex items-center justify-center size-full">
                        <FaDiscord className="inline h-3 w-3 text-white" />
                      </div>
                    </CornerRibbon>
                  </button>

                </RibbonContainer>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem className="group" onClick={() => { openCreateEventModal(ev); }}>
                  <span><Plus className="h-4 w-4 mr-2 stroke-green group-hover:stroke-green-accent" /></span>Add
                </ContextMenuItem>
                <ContextMenuItem className="group" onClick={() => { openEditEventModal(ev); }}>
                  <span><SquarePen className="h-4 w-4 mr-2 stroke-blue group-hover:stroke-blue-accent" /></span>Edit
                </ContextMenuItem>
                <ContextMenuItem className="group" onClick={() => { deleteEvent(ev); }}>
                  <span><Trash2 className="h-4 w-4 mr-2 stroke-red group-hover:stroke-red-accent" /></span>Delete
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          );
        })}
      </div>

    </div>
  );
}
EventCard.displayName = "EventCard";
