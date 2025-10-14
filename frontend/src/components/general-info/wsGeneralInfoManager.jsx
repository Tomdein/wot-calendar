import { use, useCallback, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";

import { ReadyState } from "react-use-websocket";

import WebSocketManager from "../wsManager";
import { setOnlineUsers } from "../users/usersOnlineSlice";
import { setHeartbeats } from "./heartbeatsSlice";

export default function WebSocketGeneralInfoManager() {
    const dispatch = useDispatch();
    const heartbeat = useRef({});

    const wsManager = WebSocketManager(
        "/ws/general",
        useCallback((message) => {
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
                        clearTimeout(heartbeat.current.discord_timeout);
                        dispatch(setHeartbeats([{ name: "discord_bot", state: true }]));
                        console.log("Discord bot heartbeat:", event.discord_bot_heartbeat);
                    }
                    if (event.scheduler_heartbeat) {
                        clearTimeout(heartbeat.current.scheduler_timeout);
                        dispatch(setHeartbeats([{ name: "scheduler", state: true }]));
                        console.log("Scheduler heartbeat:", event.scheduler_heartbeat);
                    }
                }
                else if (event.type === "discord" && event.action === "pong") {
                    alert(`Discord bot is online! (pong received at ${new Date(event.timestamp).toLocaleTimeString()})`);
                }
            } catch (err) {
                console.error("Failed to parse WS message", err);
            }
        }, [dispatch]),
        {
            onOpen: () => {
                console.log("WebSocket connection opened");
                heartbeat.current.discord_interval = setInterval(() => {
                    heartbeat.current.discord_timeout = setTimeout(() => { dispatch(setHeartbeats([{ name: "discord_bot", state: false }])); }, 10000);
                }, 10000);
                heartbeat.current.scheduler_interval = setInterval(() => {
                    heartbeat.current.scheduler_timeout = setTimeout(() => { dispatch(setHeartbeats([{ name: "scheduler", state: false }])); }, 10000);
                }, 10000);
            },
            onClose: () => {
                console.log("WebSocket connection closed - cleaning up heartbeat intervals");
                clearInterval(heartbeat.current.discord_interval);
                clearInterval(heartbeat.current.scheduler_interval);
                clearTimeout(heartbeat.current.discord_timeout);
                clearTimeout(heartbeat.current.scheduler_timeout);
            },
            onError: (event) => {
                console.error("WebSocket error observed:", event);
            }
        }
    );

    return wsManager;
}
