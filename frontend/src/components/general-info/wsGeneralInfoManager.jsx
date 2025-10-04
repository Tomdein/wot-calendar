import { useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";

import WebSocketManager from "../wsManager";
import { setOnlineUsers } from "../users/usersOnlineSlice";

export default function WebSocketGeneralInfoManager() {
    const dispatch = useDispatch();

    const wsManager = WebSocketManager("/ws/general", useCallback((message) => {
        if (!message) return;

        try {
            const event = JSON.parse(message.data);
            console.log("Received WS event:", event);
            if (event.type === "users_online") {
                console.log("Updating online users:", event.users);
                dispatch(setOnlineUsers(event.users));
            }
        } catch (err) {
            console.error("Failed to parse WS message", err);
        }
    }, [dispatch]));

    return wsManager;
}
