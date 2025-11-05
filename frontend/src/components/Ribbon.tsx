import { twMerge } from 'tailwind-merge';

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
            className={twMerge(`relative size-full group/ribbon ${className}`)}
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
            className={twMerge(`relative ${className}`)}
            {...props}
        />
    );
};

export const RightCornerRibbon = ({ children, hidden = false, withStripes = false, animate = false, hoverScale = 1.2,
    ribbonHeight = 31, ribbonWidth = 99, stripeHeight = 10,
    className = "", classNameRibbon = "", classNameStripe = "", ...props
}
    : React.ComponentProps<"div"> & {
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

    if (hidden) {
        return null;
    }

    return (
        <div data-slot="ribbon" className={twMerge(`absolute flex justify-center items-center -rotate-45 cursor-pointer transition duration-300 ease-in-out
                bottom-[var(--b)] right-[var(--r)]
                ${animate ? "group-hover/ribbon:translate-x-[var(--txh)] group-hover/ribbon:translate-y-[var(--tyh)] group-hover/ribbon:scale-[var(--s)]" : ""}
                ${className}
                `)}
            style={{
                ["--b" as string]: `${withStripes ? shiftStripes : shiftNoStripes}px`,
                ["--r" as string]: `${withStripes ? shiftStripes : shiftNoStripes}px`,
                ["--txh" as string]: `${withStripes ? shiftStripes - shiftStripesHover : shiftNoStripes - shiftNoStripesHover}px`,
                ["--tyh" as string]: `${withStripes ? shiftStripes - shiftStripesHover : shiftNoStripes - shiftNoStripesHover}px`,
                ["--s" as string]: hoverScale,
            }}
            {...props}
        >
            <div className="relative z-0 flex justify-center items-center stroke-0">
                {/* Stripes */}
                <svg height={ribbonHeight} width={ribbonWidth} transform="translate(0,-10)" className={twMerge(`absolute fill-red-900 transition-colors duration-300 group-hover/ribbon:fill-red-700 stroke-0 ${classNameStripe}`)}>
                    {withStripes ? <polygon points={`0 0, 0 ${stripeHeight}, ${stripeHeight} ${stripeHeight}`} /> : <></>}
                    {withStripes ? <polygon points={`${ribbonWidth} 0, ${ribbonWidth} ${stripeHeight}, ${ribbonWidth - stripeHeight} ${stripeHeight}`} /> : <></>}
                </svg>
                {/* Shadow */}
                <svg height={ribbonHeight} width={ribbonWidth} className="absolute fill-gray-900 opacity-50 origin-bottom scale-100 transition duration-300 group-hover/ribbon:scale-[var(--s)]">
                    <polygon points={`0 0, ${ribbonHeight} ${ribbonHeight}, ${ribbonWidth - ribbonHeight} ${ribbonHeight}, ${ribbonWidth} 0`} />
                </svg>
                {/* Ribbon */}
                <svg height={ribbonHeight} width={ribbonWidth} className={twMerge(`absolute fill-red-700 transition-colors duration-300 group-hover/ribbon:fill-red-500 ${classNameRibbon}`)}>
                    <polygon points={`0 0, ${ribbonHeight} ${ribbonHeight}, ${ribbonWidth - ribbonHeight} ${ribbonHeight}, ${ribbonWidth} 0`} />
                </svg>
                {/* Content */}
                <div className={`absolute box-border px-2 overflow-hidden`}
                    style={{ maxWidth: ribbonMaxWidth, maxHeight: ribbonHeight }}>
                    <span className="block overflow-hidden">{children}</span>
                </div>
            </div>
        </div>
    );
};
