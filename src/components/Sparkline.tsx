interface Props {
  values: readonly number[];
  label: string;
  width?: number;
  height?: number;
  className?: string;
  /** Fills the area under the line. */
  area?: boolean;
  /** Draw the stroke with a dashoffset reveal when motion is allowed. */
  animate?: boolean;
}

/** A tiny trend line. Green when the period ended higher, red when lower. */
export default function Sparkline({ values, label, width = 96, height = 32, className, area = false, animate = false }: Props) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - 2 - ((value - min) / span) * (height - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const up = (values.at(-1) ?? 0) >= (values[0] ?? 0);
  const color = up ? "var(--positive)" : "var(--negative)";

  return (
    <svg
      width={className ? undefined : width}
      height={className ? undefined : height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      className={className}
    >
      {area && <polygon points={`0,${height} ${points} ${width},${height}`} fill={color} opacity="0.15" />}
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        pathLength={animate ? 1 : undefined}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        strokeLinecap="round"
        className={animate ? "spark-draw" : undefined}
      />
    </svg>
  );
}
