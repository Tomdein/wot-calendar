import { useState, useCallback, useRef, useEffect } from "react";

/**
 * A hook for building controlled/uncontrolled hybrid React components.
 *
 * @template T
 * @param {object} params
 * @param {T | undefined} params.prop - Controlled value (if provided)
 * @param {T | undefined} [params.defaultProp] - Default value when uncontrolled
 * @param {(value: T) => void} [params.onChange] - Callback fired on state change
 * @returns {[T, (value: T | ((prev: T) => T)) => void]} Tuple [value, setValue]
 */
export function useControllableState<T>({
    prop,
    defaultProp,
    onChange,
}: {
    prop: T | undefined;
    defaultProp?: T;
    onChange?: (value: T) => void;
}): [T, (value: T | ((prev: T) => T)) => void] {
    // Determine control mode
    const isControlled = prop !== undefined;

    // Uncontrolled internal state
    const [uncontrolledValue, setUncontrolledValue] = useState<T>(
        defaultProp as T
    );

    // Warn if control mode changes between renders
    const wasControlled = useRef(isControlled);
    useEffect(() => {
        if (wasControlled.current !== isControlled) {
            console.error(
                `useControllableState: component changed from ${wasControlled.current ? "controlled" : "uncontrolled"
                } to ${isControlled ? "controlled" : "uncontrolled"} mode.`
            );
        }
    }, [isControlled]);

    // Effective value (controlled vs uncontrolled)
    const value = isControlled ? (prop as T) : uncontrolledValue;

    // Unified setter that supports functional updates
    const setValue = useCallback(
        (next: T | ((prev: T) => T)) => {
            const nextValue =
                typeof next === "function"
                    ? (next as (prev: T) => T)(value)
                    : next;

            if (!isControlled) {
                setUncontrolledValue(nextValue);
            }

            if (onChange) {
                onChange(nextValue);
            }
        },
        [isControlled, onChange, value]
    );

    return [value, setValue];
}