import { useState } from "react";
import { useAppSelector, useAppDispatch } from "@/hooks/redux";

// Redux
import { setNickReducer } from "@/components/nick/authSlice.tsx";
import { showNickModalReducer } from "@/store/modals-slice.tsx";

import { useConfirmDialog } from "@/hooks/use-confirm-dialog.tsx";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog.tsx"
import { Field, FieldLabel, } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";

type NickHandling =
    | {
        nick: string;
        setNick: (nick: string) => void;
    };
interface BaseModalProps extends React.ComponentProps<typeof Dialog> {
    nick: NickHandling;
    open?: boolean;
    setOpen?: (open: boolean) => void;
    defaultOpen?: boolean;
}

type NickModalProps = BaseModalProps & NickHandling;

function NickModalImpl(props: NickModalProps) {
    const dispatch = useAppDispatch();

    const [nick, setNick] = [useAppSelector((state) => state.auth.nick), (nick: string) => {
        dispatch(setNickReducer(nick));
    }];

    const open = useAppSelector((state) => state.modals.nickModal);
    const setOpen = (open: boolean) => {
        dispatch(showNickModalReducer(open));
    };

    const [nickInput, setNickInput] = useState(nick);

    const confirm = useConfirmDialog();

    const handleSetNick = async (nickInput: string) => {
        setNick(nickInput);
        setOpen(false);
    };

    async function handleClose() {
        // If nick has changed, confirm discard
        console.warn(nickInput, nick);
        if (nickInput !== nick) {
            const confirmClose = await confirm({
                title: "Discard changes?",
                description: "You have unsaved changes. Are you sure you want to discard them?",
                confirmClassName: "bg-red hover:bg-red-accent",
                confirmText: "Discard",
                cancelClassName: "bg-secondary hover:bg-tertiary border-none",
                cancelText: "Cancel",
            });

            if (confirmClose) {
                setOpen(false);
                setNickInput(nick);
                return;
            }
        } else {
            setOpen(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleClose} {...props}>
            <DialogContent className="!bg-background rounded border-none">
                <DialogHeader>
                    <DialogTitle>In-game Nick</DialogTitle>
                    <DialogDescription>
                        Zadej PŘESNĚ svůj in-game nick
                    </DialogDescription>
                </DialogHeader>

                <Field>
                    <FieldLabel htmlFor="nick" className="text-foreground">Nick</FieldLabel>
                    <Input id="nick" type="text" defaultValue={nickInput} onChange={e => setNickInput(e.target.value)} className="rounded border-none bg-primary text-primary-foreground focus-visible:ring-ring" />
                </Field>

                <DialogFooter>
                    <Button onClick={() => handleSetNick(nickInput)} className="grow rounded bg-blue hover:bg-blue-accent text-foreground shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline">Save & Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

import { ConfirmProvider } from "@/hooks/use-confirm-dialog.tsx";

export default function NickModal(props: NickModalProps) {
    return (
        <ConfirmProvider>
            <NickModalImpl {...props} />
        </ConfirmProvider>
    );
}

export { NickModal };
