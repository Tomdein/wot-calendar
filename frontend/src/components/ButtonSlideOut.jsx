import { useState } from "react";
import { twMerge } from "tailwind-merge";
import { Button } from "@/components/ui/button";

// Use direction: "up" | "down" | "left" | "right"
export default function ButtonSlideOut({ children, direction, durationMs = "500", className, onClick, ...props }) {
    const [isActive, setIsActive] = useState(false);
    const [restartKey, setRestartKey] = useState(0);

    const activate = () => {
        setIsActive(true);
        setRestartKey((prev) => prev + 1);
    };

    const rotate = direction === "left" ? "-rotate-90" : direction === "right" ? "rotate-90" : direction === "down" ? "rotate-180" : null;
    const counterRotate = direction === "left" ? "rotate-90" : direction === "right" ? "-rotate-90" : direction === "down" ? "-rotate-180" : null;

    return (
        <Button key={restartKey}
            onClick={(e) => {
                onClick?.(e);
                activate();
            }}
            className={twMerge(`p-1 overflow-hidden ${rotate} rounded-full hover:text-gray-200 hover:bg-gray-700 duration-300 transition
                ${className}`)}
            {...props}
        >
            <div className="animate-slideOutTopShow"
                onAnimationEnd={() => setIsActive(false)}
            >
                <div className={`${counterRotate}`}>
                    {children}
                </div>
            </div>
        </Button>
    );
}
