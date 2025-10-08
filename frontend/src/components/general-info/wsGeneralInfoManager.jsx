import { useCallback, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";

import { ReadyState } from "react-use-websocket";

import WebSocketManager from "../wsManager";
import { setOnlineUsers } from "../users/usersOnlineSlice";
import { setHeartbeats } from "./heartbeatsSlice";

export default function WebSocketGeneralInfoManager() {
    const dispatch = useDispatch();
    const heartbeat = useRef({});

    const wsManager = WebSocketManager("/ws/general", useCallback((message) => {
        if (!message) return;

        try {
            const event = JSON.parse(message.data);
            console.log("Received WS event:", event);
            if (event.type === "users_online") {
                console.log("Updating online users:", event.users);
                dispatch(setOnlineUsers(event.users));
            }
            else if (event.type === "service_status") {
                if (event.discord_bot_heartbeat) {
                    heartbeat.current.discord_has_heartbeat = true;
                    console.log("Discord bot heartbeat:", event.discord_bot_heartbeat);
                }
                if (event.scheduler_bot_heartbeat) {
                    heartbeat.current.scheduler_has_heartbeat = true;
                    console.log("Scheduler bot heartbeat:", event.scheduler_bot_heartbeat);
                }
            }
            else if (event.type === "discord" && event.action === "pong") {
                alert(`Discord bot is online! (pong received at ${new Date(event.timestamp).toLocaleTimeString()})`);
            }
        } catch (err) {
            console.error("Failed to parse WS message", err);
        }
    }, [dispatch]));

    useEffect(() => {
        if (wsManager.readyState === ReadyState.OPEN) {
            heartbeat.current.interval = setInterval(() => {
                if (heartbeat.current.discord_has_heartbeat === false) {
                    dispatch(setHeartbeats([{ name: "discord_bot", state: false }]));
                    console.warn("No heartbeat from Discord bot received in the last interval!");
                }
                else {
                    console.log("Heartbeat from Discord bot received.");
                    dispatch(setHeartbeats([{ name: "discord_bot", state: true }]));
                }
                heartbeat.current.discord_has_heartbeat = false;
            }, 10000);
        }
        // TODO: Set states to unknown/offline when no heartbeat is received
        else {
            if (heartbeat.current.interval) {
                clearInterval(heartbeat.current.interval);
                heartbeat.current = {};
            }
        }

        return () => {
            if (heartbeat.current) {
                clearInterval(heartbeat.current.interval);
                heartbeat.current = {};
            }
        };
    }, [wsManager.readyState, dispatch]);

    return wsManager;
}
