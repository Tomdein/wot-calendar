import { useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog.tsx"
import { Field, FieldLabel, } from "@/components/ui/field.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";

export default function NickModal({ show, onClose, nick, setNick, className = "", ...props }) {
    const [nickInput, setNickInput] = useState(nick || "");
    const handleSetNick = async (nickInput) => {
        setNick(nickInput);
        onClose();
    };

    return (
        <Dialog open={show} onOpenChange={() => { onClose() }} className={className} {...props}>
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
                    <Button onClick={() => handleSetNick(nickInput)} className="grow rounded bg-blue hover:bg-blue-accent text-foreground shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline">Save</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
