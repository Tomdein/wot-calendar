import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

import { Slot } from "@radix-ui/react-slot"


/* -------------------------------------------------------------------------------- *
 * USAGE:
    * RibbonContainer: Wraps the content that will have the ribbon
    * RibbonContent: The content that the ribbon is attached to
    * RightCornerRibbon: The actual ribbon component to be placed in the corner
 *
 * EXAMPLE:
    <RibbonContainer>
        <RibbonContent>
            Content Here
        </RibbonContent>
        <RightCornerRibbon>
            Ribbon content
        </RightCornerRibbon>
    </RibbonContainer>
 *
 * -------------------------------------------------------------------------------- */

export const RibbonContainer = ({ asChild, className, ...props }
    : React.ComponentProps<"div"> & {
        asChild?: boolean
    }
) => {
    const Comp = asChild ? Slot : "div";
    return (
        <Comp
            data-slot="ribbon-container"
            className={cn("relative size-full group/ribbon", className)}
            {...props}
        />
    );
};

export const RibbonContent = ({ asChild, className, ...props }
    : React.ComponentProps<"div"> & {
        asChild?: boolean
    }) => {
    const Comp = asChild ? Slot : "div";
    return (
        <Comp
            data-slot="ribbon-content"
            className={cn("relative", className)}
            {...props}
        />
    );
};

const CornerRibbonVariants = cva("absolute flex justify-center items-center cursor-pointer transition duration-200 ease-out", {
    variants: {
        position: {
            topLeft: "top-(--t) left-(--l) rotate-135",
            topRight: "top-(--t) right-(--r) -rotate-135",
            bottomLeft: "bottom-(--b) left-(--l) rotate-45",
            bottomRight: "bottom-(--b) right-(--r) -rotate-45",
        },
        animate: {
            true: "transition duration-200 ease-in-out group-hover/ribbon:translate-x-(--txh) group-hover/ribbon:translate-y-(--tyh) group-hover/ribbon:scale-(--s)",
            false: "",
        },
    },
    defaultVariants: {
        position: "topRight",
        animate: false,
    },
});

export const CornerRibbon = ({ children, position, hidden = false, withStripes = false, animate, hoverScale = 1.2,
    ribbonHeight = 31, ribbonWidth = 99, stripeHeight = 10,
    className, classNameRibbon, classNameStripe, ...props
}
    : React.ComponentProps<"div"> & {
        position: "topLeft" | "topRight" | "bottomLeft" | "bottomRight"
        hidden?: boolean
        withStripes?: boolean
        animate?: boolean
        hoverScale?: number
        ribbonHeight?: number
        ribbonWidth?: number
        stripeHeight?: number
        className?: string
        classNameRibbon?: string
        classNameStripe?: string
    }) => {
    // Take centered coordinates -> Edge is [-w/2, h/2] without stripes, [-w/2, h/2 + stripeHeight] with stripes
    // Take rotation matrix for 45 degrees -> [x', y'] = 1/√2[1,-1; 1,1] and solve for y' = 0 -> your shift for both x, y
    const shiftNoStripes = Math.round((-ribbonHeight + ribbonWidth) / (2 * Math.sqrt(2)));
    const shiftStripes = Math.round((-ribbonHeight + ribbonWidth - 2 * stripeHeight) / (2 * Math.sqrt(2)));
    const shiftNoStripesHover = Math.round((-ribbonHeight + ribbonWidth) * hoverScale / (2 * Math.sqrt(2)));
    const shiftStripesHover = Math.round((-ribbonHeight + ribbonWidth - 2 * stripeHeight) * hoverScale / (2 * Math.sqrt(2)));
    const ribbonMaxWidth = ribbonWidth - ribbonHeight;

    const rotateContent = position === "topLeft" || position === "topRight" ? "rotate-180" : "";

    const transformXHover = position === "topRight" || position === "bottomRight" ?
        `${withStripes ? shiftStripes - shiftStripesHover : shiftNoStripes - shiftNoStripesHover}px`
        : `${withStripes ? -(shiftStripes - shiftStripesHover) : -(shiftNoStripes - shiftNoStripesHover)}px`;
    const transformYHover = position === "bottomLeft" || position === "bottomRight" ?
        `${withStripes ? shiftStripes - shiftStripesHover : shiftNoStripes - shiftNoStripesHover}px`
        : `${withStripes ? -(shiftStripes - shiftStripesHover) : -(shiftNoStripes - shiftNoStripesHover)}px`;

    if (hidden) {
        return null;
    }

    return (
        <div data-slot="ribbon" className={cn(CornerRibbonVariants({ position, animate }), className)}
            style={{
                ["--b" as string]: `${withStripes ? shiftStripes : shiftNoStripes}px`,
                ["--t" as string]: `${withStripes ? shiftStripes : shiftNoStripes}px`,
                ["--r" as string]: `${withStripes ? shiftStripes : shiftNoStripes}px`,
                ["--l" as string]: `${withStripes ? shiftStripes : shiftNoStripes}px`,
                ["--txh" as string]: transformXHover,
                ["--tyh" as string]: transformYHover,
                ["--s" as string]: hoverScale,
                ["--s2" as string]: 1 + (hoverScale - 1) / 2,
            }}
            {...props}
        >
            <div className="relative z-0 flex justify-center items-center stroke-0 transition-[inherit] duration-[inherit] ease-[inherit]">
                {/* Stripes */}
                <svg height={ribbonHeight} width={ribbonWidth} transform={`translate(0,${-stripeHeight})`} className={cn(`absolute fill-red-900 transition-colors-[inherit] duration-[inherit] ease-[inherit] group-hover/ribbon:fill-red-700 stroke-0`, classNameStripe)}>
                    {withStripes ? <polygon points={`0 0, 0 ${stripeHeight}, ${stripeHeight} ${stripeHeight}`} /> : <></>}
                    {withStripes ? <polygon points={`${ribbonWidth} 0, ${ribbonWidth} ${stripeHeight}, ${ribbonWidth - stripeHeight} ${stripeHeight}`} /> : <></>}
                </svg>
                {/* Shadow */}
                <svg height={ribbonHeight} width={ribbonWidth} className="absolute fill-gray-900 opacity-50 origin-bottom scale-100 transition-[inherit] duration-[inherit] ease-[inherit] group-hover/ribbon:scale-y-[var(--s)] group-hover/ribbon:scale-x-[var(--s2)]">
                    <polygon points={`0 0, ${ribbonHeight} ${ribbonHeight}, ${ribbonWidth - ribbonHeight} ${ribbonHeight}, ${ribbonWidth} 0`} />
                </svg>
                {/* Ribbon */}
                <svg height={ribbonHeight} width={ribbonWidth} className={cn(`absolute fill-red-700 transition-colors-[inherit] duration-[inherit] ease-[inherit] group-hover/ribbon:fill-red-500`, classNameRibbon)}>
                    <polygon points={`0 0, ${ribbonHeight} ${ribbonHeight}, ${ribbonWidth - ribbonHeight} ${ribbonHeight}, ${ribbonWidth} 0`} />
                </svg>
                {/* Content */}
                <div className={`absolute box-border px-2 overflow-hidden ${rotateContent}`}
                    style={{ maxWidth: ribbonMaxWidth, maxHeight: ribbonHeight }}>
                    {children}
                </div>
            </div>
        </div>
    );
};
