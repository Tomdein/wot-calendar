import { useState } from "react";
import { Dialog, DialogPanel } from "@headlessui/react";
import { twMerge } from "tailwind-merge";
import { Description, Field, Input, Label, Button } from "@headlessui/react";
import CollapsibleHorizontal from "./CollapsibleHorizontal";
import MarkdownEditor from "./MarkdownEditor";
import { set } from "date-fns";

export default function DefaultMessageModal({ show, onClose, className = "", ...props }) {
    const [message, setMessage] = useState(localStorage.getItem("defaultMessage") || "");

    const handleSetMessage = async () => {
        localStorage.setItem("defaultMessage", message);
        onClose();
    };

    const handleResetMessage = async () => {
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

    return (
        <Dialog open={show} onClose={onClose} className={twMerge(`fixed inset-0 z-10 flex items-center justify-center bg-black/70 ${className}`)} {...props}>
            <DialogPanel className="flex flex-col bg-gray-800/70 p-4 rounded-4xl w-11/12 gap-4">
                <MarkdownEditor
                    vars={{}}
                    markdown={message}
                    setMarkdown={setMessage}
                />
                <div className="flex flex-row justify-center">
                    <Button onClick={handleResetMessage} className="gap-2 max-w-xs rounded-full px-3 py-1.5 bg-red-600 hover:bg-red-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Reset</Button>
                </div>
                <div className="flex flex-row justify-center">
                    <Button onClick={handleLoadMessage} className="gap-2 max-w-xs rounded-full px-3 py-1.5 bg-green-600 hover:bg-green-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">reLoad default</Button>
                </div>
                <div className="flex flex-row justify-center">
                    <Button onClick={handleSetMessage} className="gap-2 max-w-xs rounded-full px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-sm/6 font-semibold text-white shadow-inner shadow-white/10 focus:not-data-focus:outline-none data-focus:outline w-full">Save</Button>
                </div>
            </DialogPanel>
        </Dialog>
    );
}
