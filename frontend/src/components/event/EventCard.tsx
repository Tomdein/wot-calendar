import React, { useState } from "react";

import { cn } from "@/lib/utils";
import { format } from "date-fns";

import { toast } from "sonner";
import type { EventType, EventTypesType } from "@/components/event/event-type.tsx";
import type { TeamType } from "@/components/teams/team-type.tsx";
import { cva } from "class-variance-authority";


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

type EventCardProps = { date: Date, orientation: "vertical" | "horizontal", imgPos: "centered" | "uncentered" } & { events?: Array<EventType> } & React.HTMLAttributes<HTMLDivElement>;

export default function EventCard(props: EventCardProps) {
  const { date, orientation = "horizontal", imgPos = "centered", events: events, className, ...propsEvent } = props;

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
      aria-label={`Event card at ${date}`}
      className="relative m-4 size-30 bg-primary rounded"
    //   onClick={() => onOpen(events)}
    //   onKeyDown={(e) => {
    //     if (e.key === "Enter" || e.key === " ") onOpen(events);
    //   }}
    >

      {/* slices - new stacking order [relative z-0] - */}
      <div
        data-slot="event-card-slices"
        data-num-events={N}
        className={`
          relative z-0
          flex ${orientation === "horizontal" ? "flex-row" : "flex-col"} gap-0
          size-full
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

          const evType = eventTypes.find(et => et.id === ev.event.type_id) ?? { "name": "Event", "image_url": "emblem_195x195.png", "color": "#FF8904" }; // orange-400

          return (
            <button
              type="button"
              key={ev.id}
              data-slot="event-card-slice"
              data-event-id={ev.id}
              data-slice-index={i}
              data-team-id={ev.team.id}
              data-event-type-id={ev.event.type_id}
              data-event-type-name={evType.name}
              data-event-deleted={ev.deleted ? "true" : "false"}
              aria-label={`Event ${ev.id} ${evType.name} ${ev.event_at}`}
              className={`
                group/slice pointer-events-auto
                flex-1
                first:rounded-l last:rounded-r overflow-hidden
                hover:scale-y-110 hover:flex-2
                focus:z-1
                transition-all duration-200 ease-out
                `}
            >
              <div
                className={`
                  size-full bg-cover pointer-events-auto
                  relative
                  after:absolute after:inset-x-2/10 after:bottom-1/10
                  after:h-1/15 after:bg-(--team-color)
                  after:rounded-xs
                  `}
                role="img"
                aria-label={`${evType.name} ${ev.event_at ?? ""}`}
                style={{
                  backgroundImage: `url("${evType.image_url}")`,
                  backgroundPosition: bgPos,
                  boxShadow: "0 6px 18px rgba(2,6,23,0.6)",
                  ["--team-color" as string]: evType.color,
                }}
              />
            </button>
          );
        })}
      </div>

    </div>
  );
}
