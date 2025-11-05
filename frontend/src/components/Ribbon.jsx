import { twMerge } from 'tailwind-merge';

export const RibbonContainer = ({ children, className = "", ...props }) => {
    return (
        <div {...props} className={twMerge(`group relative min-h-[85px] min-w-[85px] ${className}`)}>
            {children}
        </div>
    );
};

export const RightCornerRibbon = ({ children, hidden = false, withStripes = false, animate = false, hoverScale = 1.2,
    ribbonHeight = 31, ribbonWidth = 99, stripeHeight = 10,
    className = "", classNameRibbon = "", classNameStripe = "", ...props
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
        <div className={twMerge(`absolute flex justify-center items-center -rotate-45 cursor-pointer transition duration-300 ease-in-out
                bottom-[var(--b)] right-[var(--r)]
                ${animate ? "group-hover:translate-x-[var(--txh)] group-hover:translate-y-[var(--tyh)] group-hover:scale-[var(--s)]" : ""}
                ${className}
                `)}
            style={{
                "--b": `${withStripes ? shiftStripes : shiftNoStripes}px`,
                "--r": `${withStripes ? shiftStripes : shiftNoStripes}px`,
                "--txh": `${withStripes ? shiftStripes - shiftStripesHover : shiftNoStripes - shiftNoStripesHover}px`,
                "--tyh": `${withStripes ? shiftStripes - shiftStripesHover : shiftNoStripes - shiftNoStripesHover}px`,
                "--s": hoverScale,
            }}
            {...props}
        >
            <div className="relative flex justify-center items-center stroke-0">
                {/* Ribbon */}
                <svg height={ribbonHeight} width={ribbonWidth} className={twMerge(`absolute z-2 fill-red-700 transition-colors duration-300 group-hover:fill-red-500 ${classNameRibbon}`)}>
                    <polygon points={`0 0, ${ribbonHeight} ${ribbonHeight}, ${ribbonWidth - ribbonHeight} ${ribbonHeight}, ${ribbonWidth} 0`} />
                </svg>
                {/* Shadow */}
                <svg height={ribbonHeight} width={ribbonWidth} className="absolute z-1 fill-gray-900 opacity-50 origin-bottom scale-100 transition duration-300 group-hover:scale-[var(--s)]">
                    <polygon points={`0 0, ${ribbonHeight} ${ribbonHeight}, ${ribbonWidth - ribbonHeight} ${ribbonHeight}, ${ribbonWidth} 0`} />
                </svg>
                {/* Content */}
                <div className={`absolute z-3 box-border px-2 overflow-hidden`}
                    style={{ maxWidth: ribbonMaxWidth, maxHeight: ribbonHeight }}>
                    <span className="block overflow-hidden">{children}</span>
                </div>
            </div>

            {/* Stripes */}
            <svg height={ribbonHeight} width={ribbonWidth} transform="translate(0,-10)" className={twMerge(`absolute fill-red-900 transition-colors duration-300 group-hover:fill-red-700 stroke-0 ${classNameStripe}`)}>
                {withStripes ? <polygon points={`0 0, 0 ${stripeHeight}, ${stripeHeight} ${stripeHeight}`} /> : <></>}
                {withStripes ? <polygon points={`${ribbonWidth} 0, ${ribbonWidth} ${stripeHeight}, ${ribbonWidth - stripeHeight} ${stripeHeight}`} /> : <></>}
            </svg>
            {/* <span style={{ color: "#ffffffff", fontFamily: "sans" }} className="rightCornerRibbonText">{children}</span> */}
        </div>
    );
};
