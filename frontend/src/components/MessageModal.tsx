import { useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile.ts";
import { useConfirmDialog } from "@/hooks/use-confirm-dialog.tsx";

import { format } from "date-fns";
import { cs } from "date-fns/locale";

// Redux
import { useAppSelector, useAppDispatch } from "@/hooks/redux";
import { showMessageModalReducer } from "@/store/modals-slice.tsx";
import { selectEventEditWithDate, selectEditEventDiscordMessage, setEditEventMessageReducer } from "@/components/event/eventEditSlice.tsx";
import { useGetEventTypesQuery } from "@/store/api";

import type { EventType, TeamOrCommanderType } from "@/components/event/event-type";
import type { TeamType } from "@/components/teams/team-type";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetFooter, SheetTitle } from "@/components/ui/sheet.tsx"
import { Button } from "@/components/ui/button.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import MarkdownEditor from "@/components/MarkdownEditor";

import { cn } from "@/lib/utils.ts";
import { cva } from "class-variance-authority";

const MessageModalContentVariants = cva("", {
    variants: {
        isMobile: {
            true: "w-full max-h-[80vh] max-w-[100vw]",
            false: "min-w-150",
        },
    },
    defaultVariants: {
        isMobile: false,
    },
});

export function flattenEventVars(ev: EventType, teamsLookup: TeamType[]): Record<string, string> {
    const { type_id, teams, discord, created_eventEdit_id, last_modified_eventEdit_id, last_modified_eventEdit_id_nonuser, ..._ } = ev;

    const { data: eventTypes = [] } = useGetEventTypesQuery();

    const event_type = eventTypes.find(et => et.id === type_id)?.name ?? "UnknownEvent";
    const event_color = eventTypes.find(et => et.id === type_id)?.color || "#FFFFFF";

    function getTeamOrCommander(teamOrCommander: TeamOrCommanderType): string {
        if (teamOrCommander.commander) {
            return teamOrCommander.commander;
        } else if (teamOrCommander.id) {
            const team = teamsLookup.find(t => t.id === teamOrCommander.id);
            return team ? team.name : "UnkT";
        }

        return "Unk";
    }
    const teams_string = ev.teams.map(team => getTeamOrCommander(team)).join(", ");

    return {
        id: ev.id.toString(),
        date_at: format(ev.event_at, "doM", { locale: cs }).replace(/^./, (c) => c.toUpperCase()),
        date_at_dayname: format(ev.event_at, "EEEE", { locale: cs }).replace(/^./, (c) => c.toUpperCase()),
        time_at: format(ev.event_at, "HH:mm"),
        date_to: ev.event_to ? format(ev.event_to, "doM", { locale: cs }).replace(/^./, (c) => c.toUpperCase()) : "--",
        date_to_dayname: ev.event_to ? format(ev.event_to, "EEEE", { locale: cs }).replace(/^./, (c) => c.toUpperCase()) : "--",
        time_to: ev.event_to ? format(ev.event_to, "HH:mm") : "--",
        event_type_id: ev.type_id.toString(),
        event_type: event_type,
        event_color: event_color,
        teams: teams_string,
    }

}

type MessageModalProps = React.HTMLAttributes<HTMLDivElement>;

function MessageModalImpl(props: MessageModalProps) {
    const { className, ...propsProp } = props;

    const dispatch = useAppDispatch();

    const eventStore = useAppSelector(selectEventEditWithDate);
    const messageStore = useAppSelector(selectEditEventDiscordMessage);
    const setMessageStore = (message: string) => dispatch(setEditEventMessageReducer(message));
    const vars = flattenEventVars(eventStore, []);
    const isDefaultMessage = useAppSelector((state) => state.modals.isDefaultMessage);

    const [message, setMessage] = useState(messageStore || "");

    const confirm = useConfirmDialog();

    // On different message use its value for edits
    useEffect(() => {
        setMessage(messageStore || "");
    }, [messageStore]);

    // On different isDefaultMessage if it is set to Default (true) get default message from localStorage
    useEffect(() => {
        if (isDefaultMessage) {
            const defaultMsg = localStorage.getItem("defaultMessage") || "";
            setMessage(defaultMsg);
        }
    }, [isDefaultMessage]);

    const [open, setOpen] = [useAppSelector((state) => state.modals.messageModal), (open: boolean) => {
        dispatch(showMessageModalReducer(open));
    }];

    // If editing default message, save to localStorage, else use setMessage from props
    const handleSetMessage = async () => {
        if (isDefaultMessage) {
            localStorage.setItem("defaultMessage", message);
        } else {
            setMessageStore(message);
        }
        setOpen(false);
    };

    const handleGenerateSampleMessage = async () => {
        const defaultMsg = `# <@&868469572339138590> {{type}}
    ## {{date}} sraz **nejpozději** {{time}}
    ### BOJOVÝ DŮSTOJNÍK: **{{commander}}**  + všichni, kdo budou k dispozici.
    Dojdu 👍🏼  **x**  👎🏼  Nedojdu
    **~~+`
        setMessage(defaultMsg);
    };

    const handleLoadMessage = async () => {
        const defaultMsg = localStorage.getItem("defaultMessage") || "";
        setMessage(defaultMsg);
    }

    const isMobile = useIsMobile();
    const side = isMobile ? "bottom" : "left";

    async function handleClose() {
        // If message has changed, confirm discard
        if (message !== (isDefaultMessage ? localStorage.getItem("defaultMessage") || "" : messageStore || "")) {
            const confirmClose = await confirm({
                title: "Discard changes?",
                description: "You have unsaved changes. Are you sure you want to discard them?",
                confirmText: "Discard",
                cancelText: "Cancel",
            });

            if (confirmClose) {
                setOpen(false);
                setMessage(isDefaultMessage ? (localStorage.getItem("defaultMessage") || "") : (messageStore || ""));
                return;
            }
        } else {
            setOpen(false);
        }
    }

    return (

        <Sheet open={open} onOpenChange={handleClose}>
            <SheetContent side={side} className={cn("gap-0 border-none", MessageModalContentVariants({ isMobile }), className)} {...propsProp}>
                <SheetHeader>
                    <SheetTitle>Edit {isDefaultMessage ? "default" : "event"} message</SheetTitle>
                    <SheetDescription>{isDefaultMessage ? "Set here the default message - the one that gets loaded when creating a new event" : "Edit the event message"}</SheetDescription>
                </SheetHeader>

                <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary mx-4" />

                <div className="px-4 py-4 overflow-y-auto w-full">
                    <MarkdownEditor
                        vars={vars || {}}
                        markdown={message}
                        setMarkdown={setMessage}
                    />
                </div>

                <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary mx-4" />

                <SheetFooter className="flex flex-row justify-stretch gap-4 px-4 mt-0">
                    <div className="flex flex-row justify-center flex-1">
                        <Button onClick={handleGenerateSampleMessage} className="gap-2 max-w-xs rounded px-3 py-1.5 bg-red-600 hover:bg-red-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Generate sample</Button>
                    </div>
                    <div className="flex flex-row justify-center flex-1">
                        <Button onClick={handleLoadMessage} className="gap-2 max-w-xs rounded px-3 py-1.5 bg-green-600 hover:bg-green-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">reLoad default</Button>
                    </div>
                    <div className="flex flex-row justify-center flex-1">
                        <Button onClick={handleSetMessage} className="gap-2 max-w-xs rounded px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Save & Close</Button>
                    </div>
                </SheetFooter>
                {/* </div> */}
            </SheetContent>
        </Sheet>
    );
};


import { ConfirmProvider } from "@/hooks/use-confirm-dialog.tsx";

export default function MessageModal(props: MessageModalProps) {
    return (
        <ConfirmProvider>
            <MessageModalImpl {...props} />
        </ConfirmProvider>
    );
}

export { MessageModal };
