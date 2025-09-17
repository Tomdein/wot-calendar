import { Dialog, DialogPanel } from "@headlessui/react";
import { Description, Field, Input, Label } from "@headlessui/react";

export default function NickModal({ show, onClose, nick, setNick, setIsAdmin, API_URL }) {
    const handleSetNick = async (nickInput) => {
        const resp = await fetch(`${API_URL}/setnick`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nick: nickInput }),
        });

        // Todo: nicer error handling
        if (!resp.ok) {
            const err = await resp.json();
            alert(err.detail || "Error setting nickname");
            return;
        }

        const data = await resp.json();
        setNick(data.nick);
        setIsAdmin(data.isAdmin);
        localStorage.setItem("nick", data.nick);
        localStorage.setItem("isAdmin", data.isAdmin);
        onClose();
    };

    return (
        <Dialog open={show} onClose={onClose} className="fixed inset-0 z-10 flex items-center justify-center bg-black/70">
            <DialogPanel className="bg-gray-800/70 p-4 rounded w-80">
                <Field>
                    <Label className="text-sm/6 font-medium text-white">In-game Nick</Label>
                    <Description className="text-sm/6 text-white/50">Zadej PŘESNĚ svůj in-game nick</Description>
                    <Input type="text" defaultValue={nick} onChange={e => setNick(e.target.value)} className="mt-1 mb-5 block w-full rounded-lg border-none bg-gray-700 px-3 py-1.5 text-sm/6 text-white" />
                </Field>
                {/* <Dialog.Title className="text-lg mb-2">Zadej in-game nick</Dialog.Title>
                <input type="text" defaultValue={nick} onChange={e => setNick(e.target.value)} className="w-full p-2 rounded bg-gray-700 text-white mb-3" /> */}
                <button onClick={() => handleSetNick(nick)} className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded w-full">Save</button>
            </DialogPanel>
        </Dialog>
    );
}
