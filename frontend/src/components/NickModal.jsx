import { useState } from "react";
import { Dialog, DialogPanel } from "@headlessui/react";
import { Description, Field, Input, Label, Button } from "@headlessui/react";
import { twMerge } from "tailwind-merge";

export default function NickModal({ show, onClose, nick, setNick, className = "", ...props }) {
    const [nickInput, setNickInput] = useState(nick || "");
    const handleSetNick = async (nickInput) => {
        setNick(nickInput);
        onClose();
    };

    return (
        <Dialog open={show} onClose={onClose} className={twMerge(`fixed inset-0 z-10 flex items-center justify-center bg-black/70 ${className}`)} {...props}>
            <DialogPanel className="bg-gray-800/70 p-4 rounded-4xl w-80">
                <Field>
                    <Label className="text-sm/6 font-medium text-white">In-game Nick</Label>
                    <Description className="text-sm/6 text-white/50">Zadej PŘESNĚ svůj in-game nick</Description>
                    <Input type="text" defaultValue={nickInput} onChange={e => setNickInput(e.target.value)} className="mt-1 mb-5 block w-full rounded-full border-none bg-gray-700 px-3 py-1.5 text-sm/6 text-white data-focus:outline " />
                </Field>
                <Button onClick={() => handleSetNick(nickInput)} className="gap-2 rounded-full px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Save</Button>
            </DialogPanel>
        </Dialog>
    );
}
