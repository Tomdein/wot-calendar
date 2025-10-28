// Core
import { useEffect, useState, useRef, use } from "react";
import { ReadyState } from 'react-use-websocket';
import { useSelector, useDispatch } from 'react-redux'

// Slices
import { mergeEvents, removeEvent, selectEventByDate } from './components/event/eventSlice'
import { setNick, setIsAdmin, setIsSuperAdmin } from './components/nick/authSlice'

// RTK Query
import WebSocketGeneralInfoManager from "./components/general-info/wsGeneralInfoManager";
import WebSocketEventManager from "./components/event/wsEventManager";
import { useGetEventsQuery, useGetEventTypesQuery, useGetTeamsQuery } from "./store/api";

// UI
import { TrashIcon, PlusIcon, PencilSquareIcon, ArrowPathIcon } from '@heroicons/react/24/solid'
import { FaDiscord, FaAngleDoubleUp, FaAngleDoubleDown } from "react-icons/fa";
import { format, addDays, startOfWeek, set } from "date-fns";
import { cs } from "date-fns/locale";
import { RibbonContainer, RightCornerRibbon } from "./components/Ribbon";

import defaultTheme from 'tailwindcss/defaultTheme'

// Shadcn Components
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"

// Components
import EventModal from "./components/EventModal";
import NickModal from "./components/NickModal";
import DefaultMessageModal from "./components/DefaultMessageModal";
import ButtonSlideOut from "./components/ButtonSlideOut";
import ContextMenu from "./components/ContextMenu";
import TokenSender from "./components/token/tokenSender";
import AdminPanel from "./components/AdminPanel";
import SidebarApp from "./components/SidebarApp";

import { handleDeleteEvent, sendToDiscord } from "./utils/handlersDiscord";

import { API_URL } from "./utils/const";
import { API_WS_URL } from "./utils/const";

export default function App() {
    const [showSuperAdminTab, setShowSuperAdminTab] = useState(true);
    const [showNickModal, setShowNickModal] = useState(false);
    const [showDefaultMessageModal, setShowDefaultMessageModal] = useState(false);
    const [showEventModal, setShowEventModal] = useState(false);
    const [showEditEventModal, setShowEditEventModal] = useState(false);

    const [startDate, setStartDate] = useState(new Date());

    const nick = useSelector(state => state.auth.nick);
    const isAdmin = useSelector(state => state.auth.isAdmin);
    const isSuperAdmin = useSelector(state => state.auth.isSuperAdmin);

    // Event form state
    const [editEvent, setEditEvent] = useState({
        id: "", event_at: (() => { var d = new Date(); d.setHours(19, 50, 0, 0); return d; })(),
        type: "", type_id: null, team: null, commander: nick, created_by: "", last_modified_by: "",
        discord_url: "", message: localStorage.getItem("defaultMessage") || "",
        selectedTeams: [] // For UI multi-select support
    });

    // ==================== Ctrl key handling ====================
    const [ctrlHeld, setCtrlHeld] = useState(false);
    const [ctrlShiftHeld, setCtrlShiftHeld] = useState(false);
    function downHandler({ ctrlKey, shiftKey }) {
        if (ctrlKey === true) {
            setCtrlHeld(true);

            if (shiftKey === true) {
                setCtrlShiftHeld(true);
            }
        }
    }

    function upHandler({ ctrlKey, shiftKey }) {
        if (ctrlKey === false) {
            setCtrlHeld(false);
            setCtrlShiftHeld(false);
        }
        if (shiftKey === false) {
            setCtrlShiftHeld(false);
        }
    }

    useEffect(() => {
        window.addEventListener('keydown', downHandler);
        window.addEventListener('keyup', upHandler);
        return () => {
            window.removeEventListener('keydown', downHandler);
            window.removeEventListener('keyup', upHandler);
        };
    }, []);
    // ============================================================

    // ==================== LocalStorage sync =====================

    const isLoggingPending = useRef(false); // If too many nick changes happen too quickly, avoid spamming login requests
    const isLoggingIn = useRef(false);
    async function login() {
        const params = new URLSearchParams();
        params.append("nick", nick);
        const resp = await fetch(`${API_URL}/auth-info?${params}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
        });

        const data = await resp.json();

        // If during the fetch, the nick changed again, re-login
        if (isLoggingPending.current) {
            isLoggingPending.current = false;
            return await login();
        }

        if ("isAdmin" in data) {
            dispatch(setIsAdmin(data.isAdmin));
        } else {
            dispatch(setIsAdmin(false));
        }

        if ("isSuperAdmin" in data) {
            dispatch(setIsSuperAdmin(data.isSuperAdmin));
        }
        else {
            dispatch(setIsSuperAdmin(false));
        }

        isLoggingPending.current = false;
        isLoggingIn.current = false;
        localStorage.setItem("nick", nick);
    }

    useEffect(() => {
        if (!isLoggingIn.current) {
            console.log("Nick changed, logging in:", nick);
            isLoggingIn.current = true;
            login();
        }
        else {
            isLoggingPending.current = true;
        }
    }, [nick,]);
    // ============================================================

    // =================== Fetch RTK Query data ===================
    const start_rtk_query = format(startOfWeek(startDate, { weekStartsOn: 1 }), "yyyy-MM-dd"); // Monday start
    const end_rtk_query = format(addDays(startDate, 28), "yyyy-MM-dd");
    const { data: events = [], error: eventsError, isLoading: isFetchingEvents } = useGetEventsQuery({ start: start_rtk_query, end: end_rtk_query });
    const { data: eventTypes = [], error: eventTypesError, isLoading: eventTypesLoading } = useGetEventTypesQuery();
    const { data: teams = [], error: teamsError, isLoading: teamsLoading } = useGetTeamsQuery();
    // ============================================================

    // ========================= WebSocket ========================
    TokenSender();  // Keep token in backend in sync
    const { connectionStatus, readyState } = WebSocketGeneralInfoManager();
    const usersOnline = useSelector(state => state.general.users_online);
    const { connectionStatus: connectionStatusEvents, readyState: readyStateEvents } = WebSocketEventManager();
    // ============================================================
    const discord_bot_heartbeat = useSelector(state => state.general.heartbeats.discord_bot);
    const scheduler_heartbeat = useSelector(state => state.general.heartbeats.scheduler);


    const dispatch = useDispatch();

    const openCreateModal = (event) => {
        setEditEvent(event);
        setShowEventModal(true);
    }

    const openEditModal = (event) => {
        setEditEvent(event);
        setShowEditEventModal(true);
    };

    // Build weeks (4 weeks shown)
    const today = new Date();
    const start = startOfWeek(startDate, { weekStartsOn: 1 }); // Monday start
    const weeks = Array.from({ length: 4 }, (_, w) =>
        Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d))
    );

    const findEvent = (date) => {
        const key = format(date, "yyyy-MM-dd");
        return events.find(e => format(e.event_at, "yyyy-MM-dd") === key);
    };

    // Set helpers
    const isSameDay = (d1, d2) =>
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();
    const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const todayStart = startOfDay(new Date());
    const isBeforeToday = (d) => startOfDay(d) < todayStart;

    var isAndroid = /(android)/i.test(navigator.userAgent);

    return (
        <>
            <SidebarProvider defaultOpen={false}>
                <SidebarApp />
                <SidebarInset>
                    <div className="flex flex-1 flex-col bg-background">
                        {isSuperAdmin && showSuperAdminTab &&
                            <div
                                className="px-4 flex flex-row justify-between text-xs italic text-gray-500 bg-gray-800"
                                onClick={() => setShowSuperAdminTab(false)}
                            >
                                <div className="flex-1 flex flex-row gap-2 items-center">
                                    <div>
                                        WebSocket Status:
                                    </div>
                                    <div className="flex flex-col">
                                        <div>
                                            General: {connectionStatus} {readyState === ReadyState.OPEN && <span className="text-green-400">●</span>} {readyState === ReadyState.CLOSED && <span className="text-red-400">●</span>}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex-1 flex flex-col justify-center items-center">
                                    <div>
                                        Discord Bot Heartbeat: {discord_bot_heartbeat ? "Online" : "Offline"} {discord_bot_heartbeat && <span className="text-green-400">●</span>} {!discord_bot_heartbeat && <span className="text-red-400">●</span>}
                                    </div>
                                    <div>
                                        Scheduler Heartbeat: {scheduler_heartbeat ? "Online" : "Offline"} {scheduler_heartbeat && <span className="text-green-400">●</span>} {!scheduler_heartbeat && <span className="text-red-400">●</span>}
                                    </div>
                                </div>
                                <div className="flex-1 flex-grow items-right text-right">
                                    Users online ({usersOnline.length}): {usersOnline.map((u, i) => (<span key={i} className="font-mono">{u}{usersOnline.length - i > 1 && ", "}</span>))}
                                </div>
                            </div>
                        }

                        <SidebarTrigger />

                        <AdminPanel />
                        <div className="min-h-screen bg-gray-900 text-white px-4 pb-4">
                            {/* TODO: md:items-center instead of flex-col or not */}
                            <div className="flex flex-col md:flex-row justify-between items-center">

                                <h1 className="text-2xl font-bold mb-4 flex items-center gap-4">
                                    <a className={`relative overflow-hidden aspect-square w-[80px] bg-cover bg-center bg-no-repeat cursor-pointer
                                hover:scale-110 transition-transform duration-300
                                animate-[1s_ease-in_0s_1_show]`}
                                        style={{ backgroundImage: `url("/emblem_195x195.png")` }}
                                        rel="noopener noreferrer"
                                        href="#calendar" target="_self"
                                    >
                                    </a>
                                    <div className="has-hover:scale-110 transition-transform duration-300">
                                        <a href="https://eu.wargaming.net/clans/wot/500196579/"
                                            target="_blank" rel="noopener noreferrer"
                                        >
                                            <div className="text-orange-400 cursor-pointer inline animate-[1s_ease-in_500ms_1_backwards_showSlide]">
                                                [CUPKY]
                                            </div>
                                            <div className="cursor-pointer animate-[1s_ease-in_1000ms_1_backwards_showSlide]">
                                                KŘUPKA CREW
                                            </div>
                                        </a>
                                    </div>
                                </h1>

                                <div>
                                    <div>
                                        Přihlášen jako: <span className="font-mono">{nick || <i>nikdo</i>}</span> {!!isAdmin && <span className="text-sm text-yellow-400">(admin)</span>} {!!isSuperAdmin && <span className="text-sm text-red-400">(superAdmin)</span>}
                                        {!nick && <span className="text-sm text-red-400"> - musíš zadat nick!</span>}
                                    </div>
                                    <div className="flex flex-col md:flex-row justify-center gap-2 mb-4">
                                        <button onClick={() => setShowNickModal(true)} className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700">Zadej in-game jméno</button>
                                        {!!isAdmin && <button onClick={() => setShowDefaultMessageModal(true)} className="px-3 py-2 rounded bg-blue-600 hover:bg-blue-700">Edituj výchozí zprávu</button>}
                                        {!!isAdmin && <button onClick={() => openCreateModal(editEvent)} className="px-3 py-2 rounded bg-green-600 hover:bg-green-700">Vytvoř událost</button>}
                                    </div>
                                </div>
                            </div>

                            <hr className="mt-8 mb-1 text-gray-700"></hr>

                            <div id="calendar" className="overflow-visible m-0 p-0">
                                <div className="sticky z-50 top-0">
                                    <div className="relative w-screen md:w-full -left-4 md:left-0 z-10 py-2 px-4 md:px-0 bg-gray-900/90 backdrop-blur-sm">
                                        <div className="relative">
                                            <div className="flex flex-row justify-center items-center">

                                                <a href="#calendar" className="text-sm text-gray-400 hover:text-gray-200 transition-colors duration-300">
                                                    <div className="flex flex-col items-center">
                                                        <h2 className="text-lg font-bold">Kalendář</h2>
                                                        <h3 className="text-sm">{format(startOfWeek(startDate, { weekStartsOn: 1 }), "d.M", { locale: cs })} - {format(addDays(startOfWeek(startDate, { weekStartsOn: 1 }), 27), "d.M", { locale: cs })}</h3>
                                                    </div>
                                                </a>
                                                <div className="absolute right-0 flex gap-2 text-gray-400">
                                                    <ButtonSlideOut direction={"up"} onClick={() => { setStartDate(addDays(startDate, -7)); }}>
                                                        <FaAngleDoubleUp className={`relative right-0 h-6 w-6 rounded-full`} />
                                                    </ButtonSlideOut>
                                                    <ButtonSlideOut direction={"down"} onClick={() => { setStartDate(addDays(startDate, 7)); }}>
                                                        <FaAngleDoubleDown className={`relative right-0 h-6 w-6 rounded-full`} />
                                                    </ButtonSlideOut>

                                                    {/* <button
                                            className="p-1 hover:text-gray-200 rounded-full duration-300 hover:bg-gray-700"
                                            onClick={() => { fetchEvents(); setRerenderTrigger(rerenderTrigger + 1); }}
                                        >
                                            <div>
                                                <ArrowPathIcon className={`relative right-0 h-6 w-6 rounded-full hover:scale-110 hover:bg-gray-700 transition duration-300 ${isFetchingEvents ? "animate-spin text-gray-200" : ""}`} />
                                            </div>
                                        </button> */}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid gap-6">
                                    {weeks.map((week, wi) => (
                                        <div key={wi} className="grid grid-cols-3 md:grid-cols-7 gap-2 items-stretch">
                                            {week.map((date, di) => {
                                                const event = findEvent(date);

                                                const grayOut = isBeforeToday(date) ? "opacity-50" : null;
                                                const disableOldAndEmpty = isBeforeToday(date) && (!ctrlHeld) ? "pointer-events-none" : !event ? "" : null; // TODO: remove pointer-events on empty events too

                                                const hoverBorderEvent =
                                                {
                                                    blue: event ? "hover:border-blue-600" : "group-hover:border-blue-600",
                                                    green: event ? "hover:border-green-500" : "group-hover:border-green-500",
                                                    gray: event ? "hover:border-gray-500" : "group-hover:border-gray-500",
                                                }
                                                const highlightToday = isSameDay(date, today) ? `border-2 border-green-700 ${hoverBorderEvent["green"]}` : null;
                                                const highlightWeek = isSameDay(startOfWeek(date, { weekStartsOn: 1 }), startOfWeek(today, { weekStartsOn: 1 })) ? `border-2 border-blue-800 ${hoverBorderEvent["blue"]}` : `border border-gray-700 ${hoverBorderEvent["gray"]}`;
                                                const edgePercent = 30; // how far from edges the fade begins (adjust as you like)

                                                return (
                                                    <ContextMenu
                                                        key={di}
                                                        enabled={!!isAdmin}
                                                        content={(
                                                            <div className="mt-2 flex flex-col gap-1 items-stretch">
                                                                {event && !event.discord_url && (
                                                                    <div onClick={() => sendToDiscord(event, nick, { ...event, nick: nick })} className="px-2 rounded-full bg-blue-600 hover:bg-blue-700 transition hover:scale-105 text-gray-300 shadow-lg border border-gray-700 cursor-pointer">Send</div>
                                                                )}
                                                                <div onClick={(e) => { if (event) { openEditModal(event) } else { openCreateModal(editEvent) }; e.stopPropagation(); e.preventDefault(); }} className="px-2 rounded-full bg-green-600 hover:bg-green-700 transition hover:scale-105 text-gray-300 shadow-lg border border-gray-700 cursor-pointer">{event ? "Edit" : "Create"}</div>
                                                                {event && (<div onClick={() => handleDeleteEvent(event, nick)} className="px-2 rounded-full bg-red-800 hover:bg-red-700 transition hover:scale-105 text-gray-300 shadow-lg border border-gray-700 cursor-pointer">Delete</div>)}
                                                                {disableOldAndEmpty && !ctrlHeld && (<div className="absolute bottom-full w-35 -translate-x-1/4 -translate-y-full rounded-md text-center opacity-80 bg-gray-600 hover:bg-gray-700 italic text-gray-300 shadow-lg border border-gray-700"> Press ctrl and click to close </div>)}
                                                            </div>
                                                        )}
                                                        className={`${disableOldAndEmpty}`}
                                                        aria-disabled={isBeforeToday(date)}

                                                    >
                                                        <div className={`${wi === 0 ? "" : "md:hidden"} rounded p-2 min-h-[20px]`}>
                                                            <div className="text-sm text-gray-400">{format(date, "EEEE", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</div>
                                                        </div>
                                                        <a
                                                            className={`flex-1 ${grayOut} ${event ? "cursor-pointer" : "cursor-default"}`}
                                                            href={`${isAndroid ? event?.discord_url : event?.discord_url?.replace("https://discord.com", "discord://")}`}
                                                            data-href-alt-timeout={undefined}
                                                            onClick={(e) => {
                                                                if (event?.discord_url) {
                                                                    window.open(isAndroid ? event?.discord_url : event?.discord_url?.replace("https://discord.com", "discord://"), "_blank");
                                                                    e.currentTarget.dataset.hrefAltTimeout = setTimeout(() => window.open(event?.discord_url, "_blank"), 2000);
                                                                }

                                                                // For events without discord_url, prevent the whole event being clickable
                                                                if (!event?.discord_url) {
                                                                    // window.open(event?.discord_url?.replace("https://discord.com", "discord://"), "_self");
                                                                    e.preventDefault();
                                                                }
                                                            }}
                                                            onBlur={(e) => {
                                                                clearTimeout(e.currentTarget.dataset.hrefAltTimeout);
                                                                e.currentTarget.dataset.hrefAltTimeout = undefined;
                                                            }}
                                                        >

                                                            <RibbonContainer
                                                                className={`h-full ${isFetchingEvents ? "animate-pulse pointer-events-none" : ""}
                                                ${event?.discord_url ? "cursor-pointer transition-scale duration-300 hover:scale-105" : ""}`}
                                                                onTransitionStart={(e) => { if (e.currentTarget.matches(":hover")) { e.currentTarget.style.zIndex = 16 } else { e.currentTarget.style.zIndex = 14 } }}
                                                                onTransitionEnd={(e) => { if (!e.currentTarget.matches(":hover")) { e.currentTarget.style.zIndex = "" } }}
                                                            >
                                                                <div
                                                                    className={`relative h-full overflow-hidden rounded min-h-[120px] flex flex-col justify-between
                                                        ${highlightToday ? highlightToday : highlightWeek} bg-cover bg-center bg-no-repeat
                                                        animate-[1s ease-in 0s 1 show]`}
                                                                    style={event && event.image_url ? { backgroundImage: `url(${event.image_url})` } : {}}>

                                                                    <div className="p-2">
                                                                        {/* Gradient overlay (on top of image). pointer-events-none so it doesn't block clicks */}
                                                                        {event ? (
                                                                            <div
                                                                                className="absolute inset-0 pointer-events-none z-0"
                                                                                style={{
                                                                                    background: `linear-gradient(to right,
                                                                    rgba(0, 0, 0, 0.9) 0px,
                                                                    rgba(10, 13, 17, 0) ${edgePercent}%,
                                                                    rgba(10, 13, 17, 0) calc(100% - ${edgePercent}%),
                                                                    rgba(0, 0, 0, 0.9) 100%)`
                                                                                    /* rgba(31,41,55) ≈ Tailwind gray-800; change alpha for strength */
                                                                                }}
                                                                            />) : null}
                                                                        {event ? (
                                                                            <div
                                                                                className="absolute inset-0 pointer-events-none z-0"
                                                                                style={{
                                                                                    background: `linear-gradient(to bottom,
                                                                    rgba(0, 0, 0, 0.9) 0px,
                                                                    rgba(10, 13, 17, 0) ${edgePercent}%)`
                                                                                    /* rgba(31,41,55) ≈ Tailwind gray-800; change alpha for strength */
                                                                                }}
                                                                            />) : null}


                                                                        {/* Content — put above the overlay */}
                                                                        <div className="relative z-10">
                                                                            <div className="flex justify-between items-start">
                                                                                <div className="text-sm text-gray-200">{format(date, "doM", { locale: cs }).replace(/^./, (c) => c.toUpperCase())}</div>
                                                                                {(!grayOut || ctrlShiftHeld) && !!isAdmin ? (
                                                                                    event ? (
                                                                                        ctrlHeld ? (
                                                                                            <TrashIcon className="h-4 w-4 text-red-600 hover:text-red-800 cursor-pointer" onClick={async (e) => {
                                                                                                e.stopPropagation();
                                                                                                e.preventDefault();
                                                                                                handleDeleteEvent(event, nick, false);
                                                                                            }} />
                                                                                        ) : (
                                                                                            <PencilSquareIcon className="h-4 w-4 text-blue-600 hover:text-blue-800 cursor-pointer" onClick={(e) => {
                                                                                                openEditModal(event);
                                                                                                e.stopPropagation();
                                                                                                e.preventDefault();
                                                                                            }} />
                                                                                        )
                                                                                    ) : (
                                                                                        <PlusIcon className="h-4 w-4 text-green-600 hover:text-green-800 cursor-pointer pointer-events-auto" onClick={(e) => {
                                                                                            const d = set(editEvent.event_at, { year: date.getFullYear(), month: date.getMonth(), date: date.getDate() });
                                                                                            const evnt = { ...editEvent, event_at: d };
                                                                                            openCreateModal(evnt);
                                                                                            e.stopPropagation();
                                                                                            e.preventDefault();
                                                                                        }} />
                                                                                    )) : null
                                                                                }
                                                                            </div>

                                                                        </div>
                                                                        {!event ? (<div className="text-xs text-gray-500 italic">No event</div>) : null}
                                                                    </div>

                                                                    {
                                                                        event ? (
                                                                            <div
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="w-full flex flex-col bottom-0 p-2 rounded p-1 text-sm text-center
                                                                    bg-gradient-to-t from-gray-900/50 from-30% via-gray-900/30 via-80% to-transparent to-100%"
                                                                            >
                                                                                <div>{event.type}</div>
                                                                                <div>{format(event.event_at, "HH:mm")}</div>
                                                                                <div className="text-xs text-gray-300 italic">{event.commander}</div>
                                                                            </div>

                                                                        ) : (null)
                                                                    }
                                                                </div>

                                                                <RightCornerRibbon hidden={!event?.discord_url} withStripes animate className="z-15"
                                                                    classNameRibbon="fill-indigo-500 group-hover:fill-blue-500"
                                                                    classNameStripe="fill-indigo-700 group-hover:fill-blue-700"
                                                                    ribbonHeight={window.matchMedia(`(max-width: ${defaultTheme.screens.md})`).matches ? 21 : undefined}
                                                                    ribbonWidth={window.matchMedia(`(max-width: ${defaultTheme.screens.md})`).matches ? 80 : undefined}
                                                                // onClick={() => window.open(event?.discord_url, "_blank")}
                                                                // onClick={() => window.open(event?.discord_url.replace("https://discord.com", "discord://"), "_blank")}
                                                                >
                                                                    <div className="flex items-center justify-center">
                                                                        <FaDiscord className="inline h-4 w-4 text-white" />
                                                                    </div>
                                                                </RightCornerRibbon>
                                                            </RibbonContainer>
                                                        </a>
                                                    </ContextMenu>
                                                );
                                            })}
                                        </div>
                                    ))
                                    }
                                </div >
                            </div>


                            {/* Nick Modal props: show, onClose, nick, setNick, setIsAdmin, API_URL */}
                            <NickModal
                                show={showNickModal}
                                onClose={() => { setShowNickModal(false); }}
                                nick={nick}
                                setNick={(nick) => { dispatch(setNick(nick)); }}
                                className="z-100"
                            />

                            <DefaultMessageModal
                                show={showDefaultMessageModal}
                                onClose={() => setShowDefaultMessageModal(false)}
                                className="z-100"
                            />

                            {/* EventModal props: show, onClose, event, setEvent, nick, events, setEvents, eventTypes, API_URL, fetchEventsFn */}
                            <EventModal
                                show={showEventModal || showEditEventModal}
                                onClose={() => { setShowEventModal(false); setShowEditEventModal(false); }}
                                isEditEvent={showEditEventModal}
                                event={editEvent}
                                setEvent={setEditEvent}
                                nick={nick}
                                events={events}
                                eventTypes={eventTypes}
                                teams={teams}
                                onTouchMove={(e) => {
                                    if (e.changedTouches.length === 1) {
                                        const touch = Array.from(e.changedTouches).find(t => t.identifier.toString() === e.currentTarget.dataset.touchID);
                                        if (touch) {
                                            const deltaX = touch.clientX - e.currentTarget.dataset.touchStartX;
                                            const deltaY = touch.clientY - e.currentTarget.dataset.touchStartY;
                                            // If outside +-20° = ~0.35rad (arctan(x)=x for "small" x :D) of horizontal, then scroll up/down instead of swiping
                                            if (Math.abs(deltaY) / Math.abs(deltaX) > 0.35) {
                                                e.currentTarget.firstChild.style = "";

                                                return;
                                            }
                                            else {

                                                if (Math.abs(deltaX) > 150) { // threshold
                                                    e.currentTarget.firstChild.style = "transition: transform 0.1s ease-in; transform: translateX(" + (deltaX > 0 ? "110%" : "-110%") + ");";
                                                }
                                                else {
                                                    if (Math.abs(e.currentTarget.dataset.touchDeltaXPrev) > 100) {
                                                        e.currentTarget.firstChild.style = "transition: transform 0.1s ease-out; transform: translateX(" + deltaX + "px);";
                                                    }
                                                    else {
                                                        e.currentTarget.firstChild.style = "transform: translateX(" + deltaX + "px);";
                                                    }
                                                }
                                            }
                                            e.currentTarget.dataset.touchDeltaXPrev = deltaX;
                                        }
                                    }
                                }}
                                onTouchStart={(e) => {
                                    if (e.changedTouches.length === 1) {
                                        e.currentTarget.dataset.touchStartX = e.changedTouches[0].clientX;
                                        e.currentTarget.dataset.touchStartY = e.changedTouches[0].clientY;
                                        e.currentTarget.dataset.touchID = e.changedTouches[0].identifier;
                                    }
                                }}
                                onTouchEnd={(e) => {
                                    if (e.changedTouches.length === 1) {
                                        const touch = Array.from(e.changedTouches).find(t => t.identifier.toString() === e.currentTarget.dataset.touchID);
                                        if (touch) {
                                            const deltaX = touch.clientX - e.currentTarget.dataset.touchStartX;
                                            const deltaY = touch.clientY - e.currentTarget.dataset.touchStartY;
                                            if (Math.abs(deltaY) < Math.abs(deltaX) && Math.abs(deltaX) > 150) { // threshold
                                                setTimeout(() => {
                                                    setShowEventModal(false);
                                                    setShowEditEventModal(false);
                                                }, 300);
                                            }
                                            else {
                                                e.currentTarget.firstChild.style = "";
                                            }
                                        }
                                    }
                                }}
                            />
                        </div >
                    </div>
                </SidebarInset>
            </SidebarProvider >
        </>
    );
}
