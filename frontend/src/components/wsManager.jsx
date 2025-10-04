import { useEffect, useRef, useMemo } from "react";
import { useSelector } from "react-redux";
import useWebSocket, { ReadyState } from "react-use-websocket";
import { API_WS_URL } from "../utils/const";

export default function WebSocketManager(wsUrlEnd = "/ws/general", onMessageCallback = null) {
    // Read token & nick from Redux
    const token = useSelector(state => state.token);
    const nick = useSelector(state => state.auth.nick);

    // Memoize options to prevent unnecessary reconnects
    const wsUrl = useMemo(() => `${API_WS_URL}${wsUrlEnd}?nick=${nick}&token=${token}`, [wsUrlEnd, nick, token]);

    // useWebSocket hook
    const { lastMessage, readyState } = useWebSocket(wsUrl, {
        shouldReconnect: () => true,
        onOpen: () => console.log("WebSocket connected"),
        onClose: () => console.log("WebSocket closed"),
        onError: (event) => console.error("WebSocket error observed:", event),
    });

    // Keep latest callback in a ref
    const callbackRef = useRef(onMessageCallback);

    // React to messages
    useEffect(() => {
        if (callbackRef.current) {
            callbackRef.current(lastMessage);
        } else {
            console.warn("No onMessageCallback provided");
        }
    }, [lastMessage]);

    // Optional: show connection status
    const connectionStatus = {
        [ReadyState.CONNECTING]: "Connecting",
        [ReadyState.OPEN]: "Open",
        [ReadyState.CLOSING]: "Closing",
        [ReadyState.CLOSED]: "Closed",
        [ReadyState.UNINSTANTIATED]: "Uninstantiated",
    }[readyState];

    // Return connection status and ready state for use in parent components
    return { connectionStatus, readyState };
}
