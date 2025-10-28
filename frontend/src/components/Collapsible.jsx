import { useState } from "react";

export default function Collapsible({ title, children }) {
    const [open, setOpen] = useState(false);

    return (
        <div className={`border border-gray-600 rounded-md w-fit ${open ? "overflow-auto" : "overflow-hidden"}`}>
            {/* Header */}
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex justify-between items-center px-4 py-2 bg-gray-700 hover:bg-gray-600 text-left"
            >
                <span className="font-medium">{title}</span>
                <span className="ml-2">
                    {open ? "▲" : "▼"}
                </span>
            </button>

            {/* Content */}
            <div
                className={`transition-[max-height] duration-500 ease-in-out ${open ? "max-h-[1000px]" : "max-h-0"
                    }`}
            >
                <div className="p-4 bg-gray-800">
                    {children}
                </div>
            </div>
        </div>
    );
}
