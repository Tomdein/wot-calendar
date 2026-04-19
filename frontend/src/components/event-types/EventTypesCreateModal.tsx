import { useState } from 'react';

// Redux
import { useAppSelector } from "@/hooks/redux";
import { selectNick } from '@/components/nick/authSlice';

// UI Components
import { Button } from '@/components/ui/button.tsx';
import { Separator } from '@/components/ui/separator.tsx';
import { Dialog } from '@radix-ui/react-dialog';
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

import { toastError } from "@/utils/toasts.tsx";

import { API_URL } from "@/utils/const";


export default function EventTypesCreateModal({ showCreateModal, setShowCreateModal, refetchEventTypes, isLoadingEventTypes }:
    {
        showCreateModal: boolean,
        setShowCreateModal: (value: boolean) => void,
        refetchEventTypes: () => void,
        isLoadingEventTypes: boolean
    }) {

    const nick = useAppSelector(selectNick);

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
    return (
        // Create Event Types Modal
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
    );
}
