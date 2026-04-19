import React, { useState } from 'react';
import { useIsMobile } from "@/hooks/use-mobile.ts";

import { cn } from '@/lib/utils';

// Redux
import { useAppSelector, useAppDispatch } from "@/hooks/redux";
import { selectShowEventTypesPanel, showEventTypesPanelReducer } from "@/store/modals-slice.tsx";
import { selectNick } from '@/components/nick/authSlice.tsx';
import { useGetEventTypesQuery } from '@/store/api';

// UI Components
import { Button } from '@/components/ui/button.tsx';
import { Separator } from '@/components/ui/separator.tsx';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.tsx"
import { TrashIcon, PencilSquareIcon, PlusIcon } from '@heroicons/react/24/solid';
import { Dialog } from '@radix-ui/react-dialog';
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

import { toastError } from "@/utils/toasts.tsx";

import { API_URL } from "@/utils/const";

import type { EventTypesType } from '@components/event/event-type.tsx';
import { el } from 'date-fns/locale';


type EventTypesManagementProps = React.HTMLAttributes<HTMLDivElement>;

export default function EventTypesManagement(props: EventTypesManagementProps) {
    const { className, ...propsRest } = props;

    const dispatch = useAppDispatch();

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const nick = useAppSelector(selectNick);
    const [open, setOpen] = [useAppSelector(selectShowEventTypesPanel), (open: boolean) => dispatch(showEventTypesPanelReducer(open))];
    const { data: eventTypes, isLoading: isLoadingEventTypes, refetch: refetchEventTypes } = useGetEventTypesQuery();

    // Form states
    const [formData, setFormData] = useState({
        name: "",
        name_short: "",
        color: "#3B82F6",
        image_url: ""
    });


    const handleCreateEventType = async () => {
        if (!formData.name.trim()) return;

        try {
            const response = await fetch(`${API_URL}/events/event-types`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick },
                    payload: {
                        name: formData.name.trim(),
                        name_short: formData.name_short.trim(),
                        color: formData.color,
                        image_url: formData.image_url.trim() || null,
                    }
                }),
            });

            if (!response.ok) {
                throw new Error(response.status + ": " + (response.statusText || "Failed to create event type"));
            }
            // const response_json = await response.json();

            refetchEventTypes();
            setShowCreateModal(false);
            setFormData({ name: "", name_short: "", color: "#3B82F6", image_url: "" });

        } catch (error: unknown) {
            if (typeof error === "string") {
                toastError("Failed to create event type", error);
                return;
            } else if (error instanceof Error) {
                toastError("Failed to create event type", error.message);
                return;
            } else {
                toastError("Failed to create event type", "An unknown error occurred");
                throw new Error("Error while creating event type", { cause: error });
            }
        }
    };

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
                                                    <h4 className="text-foreground font-medium overflow-x-hidden text-ellipsis">{eventType.name}</h4>
                                                    <p className="text-secondary-foreground text-sm">ID: {eventType.id}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 mr-2">
                                                <Button
                                                    onClick={() => openEditModal(eventType)}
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



                    {/* Create Event Types Modal */}
                    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                        <DialogContent className="!bg-primary rounded p-6 w-full max-w-2xl border-none">
                            <DialogHeader>
                                <DialogTitle className="text-lg font-bold text-foreground">Create New Event Type</DialogTitle>
                                <DialogDescription>
                                    Fill in the details below to create a new event type.
                                </DialogDescription>
                            </DialogHeader>

                            <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-primary-foreground mb-1">Name</label>
                                    <Input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 bg-secondary border border-secondary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:ring-blue-accent"
                                        placeholder="Enter event type name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-primary-foreground mb-1">Shortcut</label>
                                    <Input
                                        type="text"
                                        value={formData.name_short}
                                        onChange={(e) => setFormData({ ...formData, name_short: e.target.value })}
                                        className="w-full px-3 py-2 bg-secondary border border-secondary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:ring-blue-accent"
                                        placeholder="Enter event type shortcut"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-primary-foreground mb-1">Color</label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="color"
                                            value={formData.color}
                                            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                            className="w-12 h-8 rounded border border-secondary bg-secondary"
                                        />
                                        <Input
                                            type="text"
                                            value={formData.color}
                                            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                            className="flex-1 px-3 py-2 bg-secondary border border-tertiary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:ring-blue-accent"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-primary-foreground mb-1">Image URL (optional)</label>
                                    <Input
                                        type="text"
                                        value={formData.image_url}
                                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                        className="w-full px-3 py-2 bg-secondary border border-secondary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:ring-blue-accent"
                                        placeholder="Enter image URL"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <Button
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 px-4 py-2 bg-secondary hover:bg-tertiary rounded text-foreground transition-colors"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleCreateEventType}
                                    disabled={isLoadingEventTypes || !formData.name.trim()}
                                    className="flex-1 px-4 py-2 bg-green hover:bg-green-accent rounded text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isLoadingEventTypes ? "Creating..." : "Create"}
                                </Button>
                            </div>
                            {/* <DialogFooter>
                                <DialogClose asChild>
                                    <Button variant="outline">Cancel</Button>
                                </DialogClose>
                                <Button type="submit">Save changes</Button>
                            </DialogFooter> */}
                        </DialogContent>
                    </Dialog>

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
