import { useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile.ts";
import { useControllableState } from "@/hooks/use-controllable-state.tsx";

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

type MarkdownHandling =
    | {
        vars: Record<string, any>;
        message: string;
        setMessage: (message: string) => void;
    };

interface BaseModalProps extends React.ComponentProps<"div"> {
    message?: MarkdownHandling;
    isDefaultMessage?: boolean;
    open?: boolean;
    setOpen?: (open: boolean) => void;
    defaultOpen?: boolean;
}

type MessageModalProps = BaseModalProps;

import { useConfirmDialog } from "@/hooks/use-confirm-dialog.tsx";

function MessageModalImpl(props: MessageModalProps) {
    const {
        message: messageObj,
        isDefaultMessage: isDefaultMessageProp,
        open: openProp,
        setOpen: setOpenProp,
        defaultOpen: defaultOpenProp,
        className,
        ...propsMessageModal
    } = props;

    const {
        message: messageProp,
        setMessage: setMessageProp,
        vars,
    } = messageObj ?? {};

    const [message, setMessage] = useState(messageProp || "");
    const [isDefaultMessage, setIsDefaultMessage] = useState(isDefaultMessageProp || false);

    const confirm = useConfirmDialog();

    // On different message use its value for edits
    useEffect(() => {
        if (messageProp !== undefined) {
            setMessage(messageProp);
        }
    }, [messageProp]);

    // On different isDefaultMessageProp set isDefaultMessage and if its set to Default (true) get default message from localStorage
    useEffect(() => {
        if (isDefaultMessageProp !== undefined) {
            setIsDefaultMessage(isDefaultMessageProp);
            if (isDefaultMessageProp) {
                const defaultMsg = localStorage.getItem("defaultMessage") || "";
                setMessage(defaultMsg);
            }
        }
    }, [isDefaultMessageProp]);

    const [open, setOpen] = useControllableState({
        prop: openProp,
        defaultProp: defaultOpenProp,
        onChange: setOpenProp,
    });

    // const [message, setMessage] = useState(localStorage.getItem("defaultMessage") || "");

    // If editing default message, save to localStorage, else use setMessage from props
    const handleSetMessage = async () => {
        if (isDefaultMessage) {
            localStorage.setItem("defaultMessage", message);
        } else {
            if (setMessageProp) {
                setMessageProp(message);
            }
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
        if (message !== (isDefaultMessage ? localStorage.getItem("defaultMessage") || "" : messageProp || "")) {
            const confirmClose = await confirm({
                title: "Discard changes?",
                description: "You have unsaved changes. Are you sure you want to discard them?",
                confirmText: "Discard",
                cancelText: "Cancel",
            });

            if (confirmClose) {
                setOpen(false);
                setMessage(isDefaultMessage ? (localStorage.getItem("defaultMessage") || "") : (messageProp || ""));
                return;
            }
        } else {
            setOpen(false);
        }
    }

    return (

        <Sheet open={open} onOpenChange={handleClose}>
            <SheetContent side={side} className={cn("gap-0 border-none", MessageModalContentVariants({ isMobile }), className)} {...propsMessageModal}>
                {/* <div
                    data-slot="message-modal"
                    data-state={open ? "open" : "closed"}
                    className={cn("flex flex-col gap-4 pb-4 max-h-[100vh]", className)}
                    {...propsMessageModal}
                > */}
                <SheetHeader>
                    <SheetTitle>Edit {isDefaultMessage ? "default" : "event"} message</SheetTitle>
                    <SheetDescription>{isDefaultMessage ? "Set here the default message - the one that gets loaded when creating a new event" : "Edit the event message"}</SheetDescription>
                </SheetHeader>

                <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary mx-4" />

                <div className="px-4 py-4 overflow-y-auto w-full">
                    <MarkdownEditor
                        vars={{ vars }}
                        markdown={message}
                        setMarkdown={setMessage}
                    />
                </div>

                <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary mx-4" />

                <SheetFooter className="flex flex-row justify-stretch gap-4 px-4">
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
