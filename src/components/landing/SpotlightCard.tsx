import { useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** Card with a cursor-tracking radial glow. Motion-only; static under reduced motion. */
export default function SpotlightCard({ children, className = "", style }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  function onMove(event: MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = ref.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    node.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
    node.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
  }

  return (
    <div ref={ref} onMouseMove={onMove} className={`spotlight-card ${className}`} style={style}>
      {children}
    </div>
  );
}
