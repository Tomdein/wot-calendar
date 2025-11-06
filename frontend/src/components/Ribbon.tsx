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
            topLeft: "top-(--t) left-(--l) origin-(--ribbon-transform-origin) rotate-135",
            topRight: "top-(--t) right-(--r) origin-(--ribbon-transform-origin) -rotate-135",
            bottomLeft: "bottom-(--b) left-(--l) origin-(--ribbon-transform-origin) rotate-45",
            bottomRight: "bottom-(--b) right-(--r) origin-(--ribbon-transform-origin) -rotate-45",
        },
        animate: {
            true: "transition duration-200 ease-in-out group-hover/ribbon:scale-120",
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
    const ribbonFullHeight = ribbonHeight + (withStripes ? stripeHeight : 0);

    const origin_offset_x_direction = ribbonWidth / 2;

    const ribbonMaxWidth = ribbonWidth - ribbonHeight;
    const rotateContent = position === "topLeft" || position === "topRight" ? "rotate-180" : "";


    if (hidden) {
        return null;
    }

    return (
        <div data-slot="ribbon" className={cn(CornerRibbonVariants({ position, animate }), className)}
            style={{
                ["--b" as string]: `${origin_offset_x_direction - ribbonFullHeight}px`,
                ["--t" as string]: `${-origin_offset_x_direction}px`,
                ["--r" as string]: `${-origin_offset_x_direction}px`,
                ["--l" as string]: `${-origin_offset_x_direction}px`,
                ["--stripe-height" as string]: `${withStripes ? stripeHeight : 0}px`,
                ["--ribbon-shadow-height" as string]: `${ribbonHeight / 5}px`,
                ["--ribbon-width" as string]: `${ribbonWidth}px`,
                ["--origin-offset-x-direction" as string]: `${origin_offset_x_direction}px`,
                ["--origin-offset-y-direction" as string]: `${origin_offset_x_direction}px`,
                ["--ribbon-transform-origin" as string]: `${origin_offset_x_direction}px ${origin_offset_x_direction}px`,
            }}
            {...props}
        >
            <div className={`
                size-full
                relative z-0
                flex justify-center items-center stroke-0
                transition-[inherit] duration-[inherit] ease-[inherit]
                after:w-(--ribbon-width) after:h-0
                after:absolute after:top-0 after:translate-y-(--stripe-height)
                after:bg-gray-900 after:opacity-50
                after:transition-all after:duration-[inherit] after:ease-[inherit]
                group-hover/ribbon:after:-top-(--ribbon-shadow-height) group-hover/ribbon:after:translate-y-(--stripe-height)
                group-hover/ribbon:after:h-(--ribbon-shadow-height)
                `}>
                <svg height={ribbonFullHeight} width={ribbonWidth}>

                    {/* Stripes */}
                    <g className={cn(`absolute fill-red-900 transition-colors-[inherit] duration-[inherit] ease-[inherit] group-hover/ribbon:fill-red-700 stroke-0`, classNameStripe)}>
                        {withStripes ? <polygon
                            height={ribbonHeight}
                            width={ribbonWidth}
                            points={`0 0, 0 ${stripeHeight}, ${stripeHeight} ${stripeHeight}`} /> : <></>
                        }
                        {withStripes ? <polygon
                            height={ribbonHeight}
                            width={ribbonWidth}
                            points={`${ribbonWidth} 0, ${ribbonWidth} ${stripeHeight}, ${ribbonWidth - stripeHeight} ${stripeHeight}`} /> : <></>
                        }
                    </g>
                    {/* Ribbon */}
                    <g transform={withStripes ? `translate(0,${stripeHeight})` : undefined}>
                        <polygon
                            height={ribbonHeight}
                            width={ribbonWidth}
                            className={cn(`absolute fill-red-700 transition-colors-[inherit] duration-[inherit] ease-[inherit] group-hover/ribbon:fill-red-500`, classNameRibbon)}
                            points={`0 0, ${ribbonHeight} ${ribbonHeight}, ${ribbonWidth - ribbonHeight} ${ribbonHeight}, ${ribbonWidth} 0`}
                        />
                    </g>
                </svg>
                {/* Content */}
                <div className={`absolute bottom-0 box-border px-2 overflow-hidden ${rotateContent}`}
                    style={{ maxWidth: ribbonMaxWidth, maxHeight: ribbonHeight, height: ribbonHeight }}>
                    {children}
                </div>
            </div>
        </div>
    );
};
