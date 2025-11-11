import React from "react";

import { cn } from "@/lib/utils";

// RTK Query
import { useGetEventsQuery } from "@/store/api";

import { addDays, format, isSameDay, startOfWeek } from "date-fns";
import { cs } from "date-fns/locale";

// UI Components
import ButtonSlideOut from "@/components/ButtonSlideOut";
import { FaAngleDoubleUp, FaAngleDoubleDown } from "react-icons/fa";
import EventCard from "./EventCard";

type EventCalendarProps = React.HTMLAttributes<HTMLDivElement>;

export default function EventCalendar(props: EventCalendarProps) {
    const { className, ...EventCalendarProps } = props;

    const [startDate, setStartDate] = React.useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));
    const [endDate, setEndDate] = React.useState<Date>(addDays(startDate, 27));

    const { data: events, isLoading: isLoadingEvents, isError } = useGetEventsQuery({
        start: format(startDate, "yyyy-MM-dd"),
        end: format(endDate, "yyyy-MM-dd"),
        include_deleted: false,
    });

    const weeks = Array.from({ length: 4 }, (_, w) =>
        Array.from({ length: 7 }, (_, d) => addDays(startDate, w * 7 + d))
    );

    if (isError) {
        return (
            <div className={cn(`flex flex-col justify-center h-50 overflow-visible m-0 p-0 ${className}`)} {...EventCalendarProps}>
                <div className="text-xl text-red-500 p-4 text-center font-semibold">
                    Chyba při načítání událostí.
                </div>
            </div>
        );
    }

    return (
        <div
            id="calendar"
            data-slot="calendar"
            data-date-start={format(startDate, "DoM")}
            data-date-end={format(endDate, "DoM")}
            className={cn(`overflow-visible m-0 p-0 ${className}`)} {...EventCalendarProps}
        >

            {/* Calendar header with week navigation */}
            <div className="sticky top-0">
                <div className="relative w-screen md:w-full -left-4 md:left-0 py-2 px-4 md:px-0 bg-gray-900/90 backdrop-blur-sm">
                    <div className="flex flex-row justify-center items-center">
                        <a href="#calendar" className="text-sm text-primary-foreground hover:text-foreground transition-colors duration-300">
                            <div className="flex flex-col items-center">
                                <h2 className="text-lg font-bold">Kalendář</h2>
                                <h3 className="text-sm">{format(startOfWeek(startDate, { weekStartsOn: 1 }), "d.M", { locale: cs })} - {format(addDays(startOfWeek(startDate, { weekStartsOn: 1 }), 27), "d.M", { locale: cs })}</h3>
                            </div>
                        </a>
                        <div className="absolute right-0 flex gap-2 text-secondary-foreground">
                            <ButtonSlideOut className="p-2 h-full" direction={"up"} onClick={() => { setStartDate(addDays(startDate, -7)); setEndDate(addDays(endDate, -7)); }}>
                                <FaAngleDoubleUp className={`relative right-0 h-6 w-6 rounded`} />
                            </ButtonSlideOut>
                            <ButtonSlideOut className="p-2 h-full" direction={"down"} onClick={() => { setStartDate(addDays(startDate, 7)); setEndDate(addDays(endDate, 7)); }}>
                                <FaAngleDoubleDown className={`relative right-0 h-6 w-6 rounded`} />
                            </ButtonSlideOut>
                        </div>
                    </div>
                </div>
            </div>

            {/* Calendar body with events */}
            <div className="mt-4 grid gap-6">
                {weeks.map((week, wIndex) => (
                    <div key={wIndex} className="grid grid-cols-3 md:grid-cols-7 gap-2 items-stretch">
                        {week.map((day, dIndex) => {
                            if (wIndex === 0) {
                                return (
                                    <div key={dIndex} className="flex flex-col gap-2 items-stretch">
                                        <div className="text-sm text-center text-primary-foreground">{format(day, "EEEE", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</div>
                                        <EventCard index={7 - dIndex} key={dIndex} date={day} events={events?.filter(event => { return isSameDay(day, event.event_at); }).reverse() ?? []} />
                                    </div>
                                )
                            } else {
                                return (
                                    <EventCard index={7 - dIndex} key={dIndex} date={day} events={events?.filter(event => { return isSameDay(day, event.event_at); }).reverse() ?? []} />
                                )
                            }
                        }
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}