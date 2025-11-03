import React, { useState, useRef, useEffect } from 'react';

import { Button } from '@/components/ui/button';

import { twMerge } from 'tailwind-merge';

// Inspired a tiny bit by: https://medium.com/@iambharathpadhu/mastering-popovers-building-an-accessible-popover-component-in-react-with-just-html-a6e95c0be2fb
export default function ContextMenu({ children, content, enabled, ...props }) {
    const [isVisible, setIsVisible] = useState(false); // Manages the visibility state of the popover
    const popoverRef = useRef(null); // Reference to the popover element
    const triggerRef = useRef(null); // Reference to the button element that triggers the popover

    const toggleVisibility = () => {
        setIsVisible(!isVisible);
    };

    return (
        <div
            {...props}
            className={twMerge(`relative inline-block ${props.className || ''} ${!enabled ? 'pointer-events-none' : ''}`)}
            data-touch-held-timeout={undefined}
            onContextMenu={(e) => {
                if (enabled) {
                    e.preventDefault();
                    toggleVisibility();
                }
            }}
        >
            <Button
                ref={triggerRef}
                className={`${isVisible ? '*:z-56' : ''} h-full w-full flex flex-col p-0 bg-transparent border-0 shadow-none hover:bg-transparent focus:ring-0`}
                aria-haspopup="true"
                aria-expanded={isVisible}
                aria-controls="popover-content"
            >
                {children}
            </Button>
            {isVisible && (
                <div>
                    <div
                        id="popover-content"
                        ref={popoverRef}
                        className="absolute top-full left-[50%] transform z-57 -translate-x-1/2 mt-2"
                        role="dialog"
                        aria-modal="true"
                        onClick={() => setIsVisible(false)}
                    >
                        {content}
                    </div>
                    <div
                        className="w-screen h-screen fixed top-0 left-0 z-55 backdrop-blur-sm"
                        onClick={() => setIsVisible(false)}
                    />
                </div>
            )}
        </div>
    );
};
