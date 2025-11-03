import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";

export const useIsOverflow = <T extends HTMLElement = HTMLElement>(
    ref: RefObject<T>,
    callback?: (isOverflow: boolean) => void
): boolean | undefined => {
    const [isOverflow, setIsOverflow] = useState<boolean | undefined>(undefined);

    useLayoutEffect(() => {
        const { current } = ref;

        if (!current) return;

        const trigger = () => {
            const hasOverflow = current.scrollHeight > current.clientHeight;

            setIsOverflow(hasOverflow);

            if (callback) callback(hasOverflow);
        };

        if ('ResizeObserver' in window) {
            new ResizeObserver(trigger).observe(current);
        }
        trigger();
    }, [callback, ref]);

    return isOverflow;
};