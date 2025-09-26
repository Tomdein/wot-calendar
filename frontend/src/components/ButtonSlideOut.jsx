import { useState } from "react";
import { twMerge } from "tailwind-merge";

// Use direction: "up" | "down" | "left" | "right"
export default function ButtonSlideOut({ children, direction, durationMs = "750", className, onClick, ...props }) {
    const [isActive, setIsActive] = useState(false);

    const activate = () => {
        setIsActive(true);
    };

    const rotate = direction === "left" ? "-rotate-90" : direction === "right" ? "rotate-90" : direction === "down" ? "rotate-180" : null;
    const counterRotate = direction === "left" ? "rotate-90" : direction === "right" ? "-rotate-90" : direction === "down" ? "-rotate-180" : null;

    return (
        <button
            onClick={(e) => { activate(); onClick?.(e); }}
            className={twMerge(`p-1 overflow-hidden ${rotate} rounded-full hover:text-gray-200 hover:bg-gray-700 duration-300 transition
                ${className}`)}
            {...props}
        >
            <div
                style={{
                    // "--slide-out-animation": `slideOutTopShow_${durationMs}ms_ease-in_1_backwards`,
                    "animation": `${isActive && `slideOutTopShow ${durationMs}ms ease-in 1 backwards`}`
                }}
                onAnimationEnd={() => setIsActive(false)}
            >
                <div className={`${counterRotate}`}>
                    {children}
                </div>
            </div>
        </button>
    );
}
