import type { ReactNode } from "react";
import { useReveal } from "../../hooks/useReveal.ts";

interface Props {
  children: ReactNode;
  className?: string;
}

/** Once-per-view scroll reveal wrapper for landing section blocks. */
export default function SectionReveal({ children, className = "" }: Props) {
  const { ref, revealed } = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} data-revealed={revealed} className={`scroll-reveal ${className}`}>
      {children}
    </div>
  );
}
