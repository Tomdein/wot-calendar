import React, { useEffect, useState } from 'react';
import { useIsMobile } from "@/hooks/use-mobile.ts";

import { cn } from '@/lib/utils';

// Redux
import { useAppSelector, useAppDispatch } from "@/hooks/redux";
import { selectShowEventTypesPanel, showEventTypesPanelReducer } from "@/store/modals-slice.tsx";
import { selectIsSuperAdmin, selectNick } from '@/components/nick/authSlice.tsx';
import { useGetEventTypesQuery } from '@/store/api';

// UI Components
import { Button } from '@/components/ui/button.tsx';
import { Separator } from '@/components/ui/separator.tsx';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.tsx"
import { TrashIcon, PencilSquareIcon, PlusIcon } from '@heroicons/react/24/solid';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

import EventTypesCreateModal from '@/components/event-types/EventTypesCreateModal';
import EventTypesEditModal from '@/components/event-types/EventTypesEditModal';

import { toastError } from "@/utils/toasts.tsx";

import { API_URL } from "@/utils/const";


type EventTypesManagementProps = React.HTMLAttributes<HTMLDivElement>;

export default function EventTypesManagement(props: EventTypesManagementProps) {
    const { className, ...propsRest } = props;

    const dispatch = useAppDispatch();

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [includeDeleted, setIncludeDeleted] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editEventTypeID, setEditEventTypeID] = useState<number | null>(null);

    const isSuperAdmin = useAppSelector(selectIsSuperAdmin);
    const nick = useAppSelector(selectNick);
    const [open, setOpen] = [useAppSelector(selectShowEventTypesPanel), (open: boolean) => dispatch(showEventTypesPanelReducer(open))];
    const { data: eventTypes, isLoading: isLoadingEventTypes, refetch: refetchEventTypes } = useGetEventTypesQuery({ nick: nick, includeDeleted: includeDeleted });

    useEffect(() => {
        refetchEventTypes();
    }, [includeDeleted, nick]);

    const handleShowEditModal = (eventTypeID: number) => {
        setEditEventTypeID(eventTypeID);
        setShowEditModal(true);
    }

    const handleDeleteEventType = async (eventTypeID: number) => {
        try {
            const response = await fetch(`${API_URL}/events/event-types/${eventTypeID}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick },
                }),
            });

            if (!response.ok) {
                throw new Error(response.status + ": " + (response.statusText || "Failed to delete event type"));
            }

        } catch (error: unknown) {
            if (typeof error === "string") {
                toastError("Failed to delete event type", error);
                return;
            } else if (error instanceof Error) {
                toastError("Failed to delete event type", error.message);
                return;
            } else {
                toastError("Failed to delete event type", "An unknown error occurred");
                throw new Error("Error while deleting event type", { cause: error });
            }
        }
    }

    const isMobile = useIsMobile();
    const side = isMobile ? "bottom" : "left";

    return (
        <Sheet
            open={open}
            onOpenChange={(open) => setOpen(open)}
        >
            <SheetContent
                side={side}
                className={cn(`bg-background border-none ${!isMobile && "sm:max-w-fit"}`, className)}
                {...propsRest}
            >
                <div className="bg-background text-white p-6 rounded mx-auto w-full max-w-2xl">
                    <SheetHeader className="px-0">
                        <SheetTitle>Event Types Management</SheetTitle>
                        <SheetDescription>Manage event types for your calendar application</SheetDescription>
                    </SheetHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary" />

                    <div className="my-4 space-y-6">
                        {/* Header */}
                        <div className="flex justify-end items-center">
                            <Button
                                onClick={() => setShowCreateModal(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-green hover:bg-green-accent rounded text-white transition-colors"
                            >
                                <PlusIcon className="w-4 h-4" />
                                Create Event Type
                            </Button>
                        </div>

                        {isLoadingEventTypes ? (
                            <p className="mt-4 text-center">Loading event types...</p>
                        ) : (eventTypes && eventTypes.length > 0 ? (
                            <div className="bg-primary rounded overflow-hidden">
                                <div className="px-6 py-4 bg-secondary border-b border-tertiary">
                                    <h3 className="text-lg font-medium text-foreground">Event Types ({eventTypes.length})</h3>
                                    {isSuperAdmin && <Label className="bg-tertiary flex items-start gap-3 rounded p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
                                        <Checkbox
                                            checked={includeDeleted}
                                            onCheckedChange={(checked) => setIncludeDeleted(checked === "indeterminate" ? false : checked)}
                                        />
                                        <p className="text-secondary-foreground">
                                            Include Deleted
                                        </p>

                                    </Label>}
                                </div>
                                <div>
                                    {eventTypes.map((eventType) => (
                                        <div key={eventType.id} className="EventTypesManagement-EventType pl-6 py-4 flex items-center justify-between bg-transparent hover:bg-secondary/50 transition-colors">
                                            <div className="min-w-0 flex items-center gap-4 overflow-x-hidden">
                                                <div
                                                    className="w-6 min-w-6 h-6 rounded border-2 border-secondary-foreground/50"
                                                    style={{ backgroundColor: eventType.color }}
                                                />
                                                <div className="min-w-0">
                                                    <h4 className={`${eventType.deleted ? "line-through text-secondary-foreground" : "text-foreground"}  font-medium overflow-x-hidden text-ellipsis`}>{eventType.name}</h4>
                                                    <p className="text-secondary-foreground text-sm">ID: {eventType.id}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 mr-2">
                                                <Button
                                                    onClick={() => handleShowEditModal(eventType.id)}
                                                    className="!px-2 !py-1 text-secondary-foreground hover:text-primary-foreground bg-transparent hover:bg-transparent transition-colors"
                                                    title="Edit Event Type"
                                                >
                                                    <PencilSquareIcon className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    onClick={() => handleDeleteEventType(eventType.id)}
                                                    className="!px-2 !py-1 text-red hover:text-red-accent bg-transparent hover:bg-transparent transition-colors"
                                                    title="Delete Event Type"
                                                    disabled={isLoadingEventTypes}
                                                >
                                                    <TrashIcon className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                    {eventTypes.length === 0 && (
                                        <div className="px-6 py-8 text-center text-secondary-foreground">
                                            No event types found. Create your first event type!
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="mt-4 text-center">No event types available.</p>
                        ))}
                    </div>

                    <EventTypesCreateModal
                        showCreateModal={showCreateModal}
                        setShowCreateModal={setShowCreateModal}
                        refetchEventTypes={refetchEventTypes}
                        isLoadingEventTypes={isLoadingEventTypes}
                    />

                    <EventTypesEditModal
                        showEditModal={showEditModal}
                        setShowEditModal={setShowEditModal}
                        eventTypeID={editEventTypeID ?? -1}
                        refetchEventTypes={refetchEventTypes}
                        isLoadingEventTypes={isLoadingEventTypes}
                        includeDeleted={includeDeleted}
                    />

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary" />

                    <SheetFooter className="px-0">
                        <SheetClose asChild>
                            <button
                                className="bg-primary hover:bg-primary/90 text-white font-medium py-2 px-4 rounded"
                                onClick={() => setOpen(false)}
                            >
                                Close
                            </button>
                        </SheetClose>
                    </SheetFooter>
                </div>
            </SheetContent>
        </Sheet>
    );
}
