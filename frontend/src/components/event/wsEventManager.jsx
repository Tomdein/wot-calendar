import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import WebSocketManager from "../wsManager";
import { api } from "../../store/api";
import { store } from "../../store/store";

export default function WebSocketEventManager() {
    const dispatch = useDispatch();
    const apiState = useSelector(state => state[api.reducerPath]);

    const handleMessage = useCallback((message) => {
        if (!message) return;

        try {
            const message_data = JSON.parse(message.data);
            console.log("Received WS message:", message_data);

            // Get fresh state directly from store instead of relying on captured apiState
            const currentState = store.getState();
            const currentApiState = currentState[api.reducerPath];

            console.log("Fresh apiState from getState:", currentApiState);
            console.log("Captured apiState from useSelector:", apiState); if (message_data.action === "create" || message_data.action === "update") {
                // Process events array from the message
                const events = message_data.events || [];

                console.log("Received WS events:", events);
                console.log("Current queries from fresh state:", Object.keys(currentApiState.queries || {}));
                console.log("Current queries from captured state:", Object.keys(apiState.queries || {}));

                // Update all cached getEvents queries using fresh state
                Object.entries(currentApiState.queries || {}).forEach(([queryKey, queryState]) => {
                    console.log("Processing queryKey:", queryKey);
                    if (queryKey.startsWith('getEvents(') && queryState.data) {
                        try {
                            console.log("Found getEvents query:", queryKey);
                            // Extract query args from the cache key
                            const argsMatch = queryKey.match(/getEvents\((.+)\)/);
                            if (argsMatch) {
                                const queryArgs = JSON.parse(argsMatch[1]);
                                console.log("Parsed queryArgs:", queryArgs);
                                const startDate = new Date(queryArgs.start);
                                const endDate = new Date(queryArgs.end);

                                console.log("Updating cache for queryArgs:", queryArgs);
                                dispatch(
                                    api.util.updateQueryData('getEvents', queryArgs, (draft) => {
                                        console.log("Inside updateQueryData callback, draft length:", draft.length);
                                        events.forEach(event => {
                                            // Check if the event falls within the query's date range
                                            const eventDate = new Date(event.event_at);
                                            console.log("Checking event:", event.id, "date:", eventDate);

                                            if (eventDate >= startDate && eventDate <= endDate) {
                                                console.log("Event is within date range, updating:", event.id);
                                                // Find and update existing event or add new one
                                                const existingIndex = draft.findIndex(e => e.id === event.id);
                                                if (existingIndex >= 0) {
                                                    // Overwrite existing event
                                                    console.log("Overwriting existing event at index:", existingIndex);
                                                    draft[existingIndex] = event;
                                                } else {
                                                    // Add new event
                                                    console.log("Adding new event:", event.id);
                                                    draft.push(event);
                                                }
                                            } else {
                                                console.log("Event is outside date range:", event.id, eventDate, "not between", startDate, "and", endDate);
                                                console.warn("Event: ", event.id, " should be removed from some caches but automatic removal is not implemented.");
                                            }
                                        });
                                    })
                                );
                            }
                        } catch (parseErr) {
                            console.warn("Failed to parse query args:", parseErr);
                        }
                    }
                });
            }
            else if (message_data.action === "delete") {
                // Process event_ids array from the message
                const eventIds = message_data.event_ids || [];

                console.log("Received WS delete ids:", eventIds);
                console.log("Current queries for deletion from fresh state:", Object.keys(currentApiState.queries || {}));
                console.log("Current queries for deletion from captured state:", Object.keys(apiState.queries || {}));

                // Remove events from all cached getEvents queries using fresh state
                Object.entries(currentApiState.queries || {}).forEach(([queryKey, queryState]) => {
                    if (queryKey.startsWith('getEvents(') && queryState.data) {
                        try {
                            console.log("Processing queryKey for deletion:", queryKey);
                            const argsMatch = queryKey.match(/getEvents\((.+)\)/);
                            if (argsMatch) {
                                const queryArgs = JSON.parse(argsMatch[1]);
                                console.log("Deleting from queryArgs:", queryArgs);
                                dispatch(
                                    api.util.updateQueryData('getEvents', queryArgs, (draft) => {
                                        console.log("Current draft before deletion:", draft.length, "events");
                                        // Remove all events with matching IDs
                                        eventIds.forEach(eventId => {
                                            console.log("Looking for event ID to delete:", eventId);
                                            const index = draft.findIndex(e => e.id === eventId);
                                            if (index >= 0) {
                                                console.log("Found and deleting event at index:", index);
                                                draft.splice(index, 1);
                                            } else {
                                                console.log("Event ID not found in cache:", eventId);
                                            }
                                        });
                                        console.log("Draft after deletion:", draft.length, "events");
                                    })
                                );
                            }
                        } catch (parseErr) {
                            console.warn("Failed to parse query args:", parseErr);
                        }
                    }
                });
            }
        } catch (err) {
            console.error("Failed to parse WS message", err);
        }
    }, [dispatch]);

    // Call WebSocketManager hook directly in component body
    const wsManager = WebSocketManager("/ws/events", handleMessage);

    return wsManager;
}
