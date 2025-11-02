import { useState, useRef, createContext, useContext, useCallback, useEffect, useLayoutEffect } from "react";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";

import { useId } from '@radix-ui/react-id';
import { Presence } from '@radix-ui/react-presence';
import { Button } from "@/components/ui/button.tsx";

import { useControllableState } from "@/hooks/use-controllable-state.tsx";

/* ------------------------------------------------------------------------------------
 * Collapsible
 * ----------------------------------------------------------------------------------*/

const CollapsibleVariants = cva("", {
    variants: {
        direction: {
            down: "border border-gray-600 rounded-md w-fit data-[state=open]:overflow-auto data-[state=closed]:overflow-hidden",
            right: "flex items-stretch h-full",
        },
    },
    defaultVariants: {
        direction: "down",
    },
});

const COLLAPSIBLE_NAME = "Collapsible";

type CollapsibleContextValue = {
    contentId: string;
    direction?: "down" | "right";
    disabled?: boolean;
    open: boolean;
    onOpenToggle(): void;
};

const CollapsibleContext = createContext<CollapsibleContextValue | undefined>(undefined);
// CollapsibleContext.displayName = COLLAPSIBLE_NAME + "Context";

interface CollapsibleProps extends React.ComponentProps<"div"> {
    defaultOpen?: boolean;
    open?: boolean;
    direction?: "down" | "right";
    disabled?: boolean;
    onOpenChange?(open: boolean): void;
}

export default function Collapsible({ direction = "down", ...props }: { direction: "down" | "right"; } & CollapsibleProps) {
    const {
        open: openProp,
        defaultOpen,
        onOpenChange,
        disabled,
        className,
        ...collapsibleProps
    } = props;

    const [open, setOpen] = useControllableState({
        prop: openProp,
        defaultProp: defaultOpen ?? false,
        onChange: onOpenChange,
    });

    return (
        <CollapsibleContext value={{ contentId: useId(), direction, disabled, open, onOpenToggle: useCallback(() => setOpen(prevOpen => !prevOpen), [setOpen]) }}>
            <div
                data-slot="collapsible-context"
                data-state={open ? "open" : "closed"}
                data-disabled={disabled ? "" : undefined}
                className={CollapsibleVariants({ direction })}
                {...collapsibleProps}
            >
            </div>
        </CollapsibleContext>
    );
}

Collapsible.displayName = COLLAPSIBLE_NAME;

/* ------------------------------------------------------------------------------------
 * CollapsibleTrigger
 * ----------------------------------------------------------------------------------*/


const CollapsibleTriggerVariants = cva("", {
    variants: {
        direction: {
            down: "w-full flex justify-between items-center px-4 py-2 bg-gray-700 hover:bg-gray-600 text-left",
            right: `
                h-full flex items-center justify-center px-2 py-2
                bg-gray-700 hover:bg-gray-600 text-white
                transition-[border] duration-1000
                data-[state=open]:rounded-none data-[state=closed]:rounded-r-md data-[state=closed]:delay-500
                [writing-mode:vertical-rl] [text-orientation:mixed]
            `,
        },
    },
    defaultVariants: {
        direction: "down",
    },
});

const TRIGGER_NAME = "CollapsibleTrigger";

function CollapsibleTrigger({ title, ...props }: { title: string } & React.ComponentProps<"button">) {
    const context = useContext(CollapsibleContext);
    if (!context) {
        throw new Error(`${TRIGGER_NAME} must be used within a ${COLLAPSIBLE_NAME}`);
    }

    const { className, ...collapsibleProps } = props;

    return (
        <Button
            type="button"
            data-slot="collapsible-trigger"
            aria-controls={context.contentId}
            aria-expanded={context.open || false}
            data-state={context.open ? "open" : "closed"}
            data-disabled={context.disabled ? "" : undefined}
            disabled={context.disabled}
            onClick={context.onOpenToggle}
            className={cn(CollapsibleTriggerVariants({ direction: context.direction }), className)}
            {...collapsibleProps}
        >
            {context.direction === "down" && (
                <>
                    <span className="font-medium">{title}</span>
                    <span className="ml-2">{context.open ? "▲" : "▼"}</span>
                </>
            )}
            {context.direction === "right" && (
                <>
                    <span className="mt-1 mb-1 font-medium">{title}</span>
                    <span className="mt-1 mb-1">{context.open ? "◀" : "▶"}</span>
                </>
            )}
        </Button>
    );

}

CollapsibleTrigger.displayName = TRIGGER_NAME;

/* ------------------------------------------------------------------------------------
 * CollapsibleContent
 * ----------------------------------------------------------------------------------*/

const CONTENT_NAME = "CollapsibleContent";

interface CollapsibleContentProps extends React.ComponentProps<"div"> {
    forceMount?: true;
}

function CollapsibleContent(props: CollapsibleContentProps) {
    const context = useContext(CollapsibleContext);
    if (!context) {
        throw new Error(`${CONTENT_NAME} must be used within a ${COLLAPSIBLE_NAME}`);
    }

    const { forceMount, ...contentProps } = props;

    return (
        <Presence present={forceMount || context.open}>
            {({ present }) => (
                <CollapsibleContentImpl {...contentProps} present={present} />
            )}
        </Presence>
    );
}

CollapsibleContent.displayName = CONTENT_NAME;

/* ----------------------------------------------------------------------------------*/

const CollapsibleContentImplVariants = cva("", {
    variants: {
        direction: {
            down: "transition-[max-height] duration-500 ease-in-out data-[state=open]:max-h-[1000px] data-[state=closed]:max-h-0",
            right: `
                bg-gray-800 flex-grow flex-shrink-0 h-full rounded-r-md
                transition-[width] duration-500 ease-in-out
                data-[state=open]:w-[500px] data-[state=closed]:w-0
                data-[state=open]:overflow-auto data-[state=closed]:overflow-hidden
            `,
        },
    },
    defaultVariants: {
        direction: "down",
    },
});

interface CollapsibleContentImplProps extends React.ComponentProps<"div"> {
    present: boolean;
}

function CollapsibleContentImpl(props: CollapsibleContentImplProps) {
    const { present, children, ref: forwardedRef, ...contentProps } = props;
    const context = useContext(CollapsibleContext);
    if (!context) {
        throw new Error(`${CONTENT_NAME + "Impl"} must be used within a ${COLLAPSIBLE_NAME}`);
    }

    // const [isPresent, setIsPresent] = useState(present);
    // const isOpen = context.open || isPresent;

    const [isPresent, setIsPresent] = useState(present);
    const ref = useRef<React.ComponentRef<"div">>(null);

    const heightRef = useRef<number | undefined>(0);
    const height = heightRef.current;
    const widthRef = useRef<number | undefined>(0);
    const width = widthRef.current;

    const isOpen = context.open || isPresent;
    const isMountAnimationPreventedRef = useRef(isOpen);
    const originalStylesRef = useRef<Record<string, string>>(undefined);

    useEffect(() => {
        const rAF = requestAnimationFrame(() => (isMountAnimationPreventedRef.current = false));
        return () => cancelAnimationFrame(rAF);
    }, []);

    useLayoutEffect(() => {
        const node = ref.current;
        if (node) {
            originalStylesRef.current = originalStylesRef.current || {
                transitionDuration: node.style.transitionDuration,
                animationName: node.style.animationName,
            };
            // block any animations/transitions so the element renders at its full dimensions
            node.style.transitionDuration = '0s';
            node.style.animationName = 'none';

            // get width and height from full dimensions
            const rect = node.getBoundingClientRect();
            heightRef.current = rect.height;
            widthRef.current = rect.width;

            // kick off any animations/transitions that were originally set up if it isn't the initial mount
            if (!isMountAnimationPreventedRef.current) {
                node.style.transitionDuration = originalStylesRef.current.transitionDuration!;
                node.style.animationName = originalStylesRef.current.animationName!;
            }

            setIsPresent(present);
        }
        /**
         * depends on `context.open` because it will change to `false`
         * when a close is triggered but `present` will be `false` on
         * animation end (so when close finishes). This allows us to
         * retrieve the dimensions *before* closing.
         */
    }, [context.open, present]);

    return (
        <div
            data-slot="collapsible-content"
            data-state={context.open ? "open" : "closed"}
            data-disabled={context.disabled ? "" : undefined}
            id={context.contentId}
            hidden={!isOpen}
            ref={ref}
            role="region"
            // aria-labelledby={context.triggerId}
            className={cn(CollapsibleContentImplVariants({ direction: context.direction }), props.className)}
            style={{
                [`--collapsible-content-height` as any]: height ? `${height}px` : undefined,
                [`--collapsible-content-width` as any]: width ? `${width}px` : undefined,
                ...props.style,
            }}
            {...contentProps}
        >
            {/* {context.direction === "down" && <div className="p-4 bg-gray-800">{context.open && children}</div>}
            {context.direction === "right" && <div className="p-4 h-full">{context.open && children}</div>} */}
            {context.direction === "down" && <div className="p-4 bg-gray-800">{isOpen && children}</div>}
            {context.direction === "right" && <div className="p-4 h-full">{isOpen && children}</div>}
            {/* {context.direction === "down" && <div className="p-4 bg-gray-800">{children}</div>}
            {context.direction === "right" && <div className="p-4 h-full">{children}</div>} */}
        </div>
    );
}

CollapsibleContent.displayName = CONTENT_NAME + "Impl";

/* ----------------------------------------------------------------------------------*/

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
