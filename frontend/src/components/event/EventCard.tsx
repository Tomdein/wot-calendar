import { useState } from "react";

import { cn } from "@/lib/utils";
import { format } from "date-fns";

import { toast } from "sonner";
import type { EventType, EventTypesType } from "@/components/event/event-type.tsx";
import type { TeamType } from "@/components/teams/team-type.tsx";


const eventTypes: EventTypesType[] = [
  {
    "id": 0,
    "name": "Unknown",
    "color": "#FFFFFF",
    "image_url": "emblem_195x195.png"
  },
  {
    "id": 1,
    "name": "Šarvátky (SH10)",
    "color": "#FF00FF",
    "image_url": "/bg-advances.png"
  },
  {
    "id": 2,
    "name": "Šarvátky (SH8)",
    "color": "#FFFF00",
    "image_url": "/bg-advances.png"
  },
  {
    "id": 3,
    "name": "Ofenzívy",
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

type EventCardProps = { date: Date } & { events?: Array<EventType> } & React.HTMLAttributes<HTMLDivElement>;

export default function EventCard(props: EventCardProps) {
  const { date, events: events, className, ...propsEvent } = props;

  // const cachedValue = useMemo(calculateValue, dependencies)
  // const cachedValue = useMemo(calculateValue, date)

  //     return (
  //         <div {...propsEvent}>
  //             {events.map((event) => (
  //                 <div key={event.id}>
  //                     <h3>{event.title}</h3>
  //                     <p>{event.description}</p>
  //                 </div>
  //             ))}
  //         </div>
  //     );
  // }

  const onOpen = (events: Array<EventType>) => {
    console.log("Event details opening not implemented yet for events:", events);
    toast("Event details opening is not implemented yet.",
      {
        description: `Events at this date: ${events}`,
        duration: 8000,
        classNames: {
          title: "!text-destructive !text-center",
          description: "!text-destructive/90 !text-center",
          content: "grow",
        },
      }
    );
    // Implement modal or detailed view opening logic here
  }

  if (events === undefined) {
    return (
      <div className="p-4 text-center text-red">
        No events added!
      </div>
    );
  }

  const N = Math.max(1, events.length);
  const sliceWidthPercent = 100 / N;

  return (
    <div
      data-slot="event-card"
      data-num-events={N}
      className="m-4 size-30 bg-primary"
    >
      <button
        className={cn("size-full relative rounded-lg overflow-hidden bg-slate-900 text-white", className)}
        type="button"
        // style={{ width: size, height: size }}
        // role="button"
        aria-label={`${N} event${N > 1 ? "s" : ""}. Open details`}
        onClick={() => onOpen(events)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onOpen(events);
        }}
        tabIndex={0}
      >
        {/* background fallback */}
        <div
          data-slot="event-card-bg-fallback"
          className="absolute inset-0 bg-gradient-to-br from-slate-900 to-slate-800" />

        {/* slices */}
        <div className="absolute inset-0 pointer-events-none">
          {events.map((ev, i) => {
            // we use background-position to shift the image so slices look like pieces of the same image
            // compute background-position X as percentage: center each slice on its percent center
            const centerPercent = (i + 0.5) * sliceWidthPercent;
            // background-position expects "x% y%" string
            const bgPos = `${centerPercent}% 50%`;

            // left position for the slice
            const leftPercent = i * sliceWidthPercent;

            const eventImageUrl = eventTypes.find(et => et.id === ev.event.type_id)?.image_url;
            const eventType = eventTypes.find(et => et.id === ev.event.type_id)?.name ?? "Event";

            return (
              <div
                key={ev.id ?? i}
                // pointer-events auto for hover effect - but top-level click handled by wrapper
                className="absolute top-0 bottom-0 transition-transform duration-200 ease-out transform-gpu hover:scale-110 hover:z-20"
                style={{
                  left: `${leftPercent}%`,
                  width: `${sliceWidthPercent}%`,
                  // make sure slices overlap slightly so there is no tiny seam; negative margin or overlap by a px
                  // using translateZ to trigger gpu acceleration via transform-gpu
                }}
              >
                <div
                  className="h-full w-full bg-center bg-cover rounded-lg pointer-events-auto"
                  role="img"
                  aria-label={`${eventType} ${ev.event_at ?? ""}`}
                  style={{
                    backgroundImage: `url("${eventImageUrl}")`,
                    backgroundPosition: bgPos,
                    // small box-shadow so scaled one looks raised
                    boxShadow: "0 6px 18px rgba(2,6,23,0.6)",
                  }}
                // when hovered we want the slice to increase height slightly so it feels like expansion
                />
              </div>
            );
          })}
        </div>

        {/* content overlay - for title/time centered */}
        <div className="absolute inset-0 flex flex-col justify-center items-center px-2 pointer-events-none">
          <div className="text-sm font-semibold text-center leading-tight drop-shadow-sm">
            {eventTypes[events[0]?.event.type_id]?.name ?? "No events"}
          </div>
          <div className="text-xs text-slate-200 mt-1">{format(events[0]?.event_at ?? "", "H:mm")}</div>
        </div>

        {/* color bars at bottom */}
        <div className="absolute left-2 right-2 bottom-2 flex gap-1 items-end pointer-events-none">
          {events.map((ev, i) => {
            const teamColor = teams.find(t => t.id === ev.team.id)?.color ?? "#06b6d4";
            const eventType = eventTypes.find(et => et.id === ev.event.type_id)?.name ?? `Event ${i + 1}`;

            return (

              <div
                key={`bar-${ev.id ?? i}`}
                style={{
                  backgroundColor: teamColor,
                  height: 6,
                  width: `${Math.max(6, 100 / Math.max(1, events.length))}%`,
                  borderRadius: 4,
                }}
                title={eventType}
                aria-hidden="true"
              />
            )
          }
          )}
        </div>
      </button>
    </div>
  );
}
