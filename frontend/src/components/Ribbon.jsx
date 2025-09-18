export const RibbonContainer = ({ children, className }) => {
    return (
        <div className={`group relative min-h-[85px] min-w-[85px] ${className || ""}`}>
            {children}
        </div>
    );
};

export const RightCornerRibbon = ({ children, withStripes = false, animate = false }) => {
    const ribbonHeight = 31;
    const ribbonWidth = 99;
    const stripeHeight = 10;
    const hoverScale = 1.2;
    // Take centered coordinates -> Edge is [-w/2, h/2] without stripes, [-w/2, h/2 + stripeHeight] with stripes
    // Take rotation matrix for 45 degrees -> [x', y'] = 1/√2[1,-1; 1,1] and solve for y' = 0 -> your shift for both x, y
    const shiftNoStripes = Math.round((-ribbonHeight + ribbonWidth) / (2 * Math.sqrt(2)));
    const shiftStripes = Math.round((-ribbonHeight + ribbonWidth - 2 * stripeHeight) / (2 * Math.sqrt(2)));
    const shiftNoStripesHover = Math.round((-ribbonHeight + ribbonWidth) * hoverScale / (2 * Math.sqrt(2)));
    const shiftStripesHover = Math.round((-ribbonHeight + ribbonWidth - 2 * stripeHeight) * hoverScale / (2 * Math.sqrt(2)));
    const ribbonMaxWidth = ribbonWidth - ribbonHeight;
    return (
        <div className={`absolute flex justify-center items-center -rotate-45 cursor-pointer transition duration-300 ease-in-out
                bottom-[var(--b)] right-[var(--r)]
                ${animate ? "group-hover:translate-x-[var(--txh)] group-hover:translate-y-[var(--tyh)] group-hover:scale-[var(--s)]" : ""}
            `}
            style={{
                "--b": `${withStripes ? shiftStripes : shiftNoStripes}px`,
                "--r": `${withStripes ? shiftStripes : shiftNoStripes}px`,
                "--txh": `${withStripes ? shiftStripes - shiftStripesHover : shiftNoStripes - shiftNoStripesHover}px`,
                "--tyh": `${withStripes ? shiftStripes - shiftStripesHover : shiftNoStripes - shiftNoStripesHover}px`,
                "--s": hoverScale,
            }}>
            <div className="relative flex justify-center items-center">
                <svg height={ribbonHeight} width={ribbonWidth} className="absolute">
                    <polygon points={`0 0, ${ribbonHeight} ${ribbonHeight}, ${ribbonWidth - ribbonHeight} ${ribbonHeight}, ${ribbonWidth} 0`} className="fill-red-700 stroke-0" />
                </svg>
                <div className={`absolute z-10 box-border px-2 overflow-hidden`}
                    style={{ maxWidth: ribbonMaxWidth, maxHeight: ribbonHeight }}>
                    <span className="block overflow-hidden">{children}</span>
                </div>
            </div>
            <svg height={ribbonHeight} width={ribbonWidth} transform="translate(0,-10)" className="absolute">
                {withStripes ? <polygon points={`0 0, 0 ${stripeHeight}, ${stripeHeight} ${stripeHeight}`} className="fill-red-900 stroke-0" /> : <></>}
                {withStripes ? <polygon points={`${ribbonWidth} 0, ${ribbonWidth} ${stripeHeight}, ${ribbonWidth - stripeHeight} ${stripeHeight}`} className="fill-red-900 stroke-0" /> : <></>}
            </svg>
            {/* <span style={{ color: "#ffffffff", fontFamily: "sans" }} className="rightCornerRibbonText">{children}</span> */}
        </div>
    );
};
