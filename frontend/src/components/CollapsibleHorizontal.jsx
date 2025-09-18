import { useState } from "react";

export default function HorizontalCollapsible({ title, children }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="flex items-stretch h-full">
            {/* Vertical toggle button */}
            <button
                onClick={() => setOpen(!open)}
                className={`flex items-center justify-center bg-gray-700 hover:bg-gray-600 text-white px-2 py-2 transition-[border] duration-1000 ${open ? "rounded-none" : "rounded-r-md delay-500"
                    }`}
                style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
            >
                <span className="mt-1 mb-1 font-medium">{title}</span>
                <span className="mt-1 mb-1">{open ? "◀" : "▶"}</span>
            </button>

            {/* Collapsible container */}
            <div
                // delay-[-150ms] if there is the bottom slider showing up - to avoid jumpy animation
                className="rounded-r-md transition-[width] duration-500 ease-in-out bg-gray-800 flex-grow flex-shrink-0 h-full"
                style={{
                    width: open ? "500px" : "0px",
                    overflow: open ? "auto" : "hidden",
                }}
            >
                <div className="p-4 h-full">{children}</div>
            </div>
        </div>
    );
}
