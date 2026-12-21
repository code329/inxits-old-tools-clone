import React from "react";

const Riskometer = ({ riskLevel = 0 }: { riskLevel: number }) => {
    const segments = [
        { label: ["VERY HIGH"], color: "#db0102" },
        { label: ["HIGH"], color: "#fc5504" },
        { label: ["MODERATELY", "HIGH"], color: "#ff8f05" },
        { label: ["MODERATE"], color: "#ffd409" },
        { label: ["LOW TO", "MODERATE"], color: "#bcd426" },
        { label: ["LOW"], color: "#5fc217" },
    ];

    const cx = 150;
    const cy = 150;
    const r = 140;
    const arrowLength = 100;

    const getCoordinatesForAngle = (angleDeg: number, radius: number) => {
        const angleRad = (angleDeg * Math.PI) / 180;
        return {
            x: cx + radius * Math.cos(angleRad),
            y: cy - radius * Math.sin(angleRad), // flip y-axis for SVG (upward)
        };
    };

    const arrowAngle = 180 * (riskLevel / 5);
    const arrowTip = getCoordinatesForAngle(arrowAngle, arrowLength);

    return (
        <svg viewBox="0 0 300 180" width="100%" height="auto">
            {/* Draw segments */}
            {segments.map((seg, i) => {
                const startAngle = 0 + (i * 180) / segments.length;
                const endAngle = 0 + ((i + 1) * 180) / segments.length;

                const start = getCoordinatesForAngle(startAngle, r);
                const end = getCoordinatesForAngle(endAngle, r);

                const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

                return (
                    <path
                        key={i}
                        d={`M${cx},${cy} L${start.x},${start.y} A${r},${r} 0 ${largeArcFlag} 0 ${end.x},${end.y} Z`}
                        fill={seg.color}
                        stroke="#fff"
                        strokeWidth="1"
                    />
                );
            })}

            {/* Labels */}
            {segments.map((seg, i) => {
                const midAngle = ((i + 0.5) * 180) / segments.length;
                const pos = getCoordinatesForAngle(midAngle, 100);
                return (
                    <text
                        key={i}
                        x={pos.x}
                        y={pos.y}
                        fontSize="8"
                        textAnchor="middle"
                        fill="#000"
                        dominantBaseline="middle"
                        style={{ fontWeight: "bold" }}
                    >
                        {seg.label.map((line, index) => (
                            <tspan x={pos.x} dy={index === 0 ? "0" : "10"} key={index}>
                                {line}
                            </tspan>
                        ))}
                    </text>
                );
            })}


            {/* Arrow */}
            <line
                x1={cx}
                y1={cy}
                x2={arrowTip.x}
                y2={arrowTip.y}
                stroke="#000"
                strokeWidth="3"
                markerEnd="url(#arrowhead)"
            />

            <defs>
                <marker
                    id="arrowhead"
                    markerWidth="6"
                    markerHeight="6"
                    refX="0"
                    refY="3"
                    orient="auto"
                >
                    <path d="M0,0 L0,6 L6,3 Z" fill="#000" />
                </marker>
            </defs>

            <circle cx={cx} cy={cy} r="4" fill="#000" />
        </svg>
    );
};

export default Riskometer;
