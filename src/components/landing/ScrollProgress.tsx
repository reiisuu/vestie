import { useScrollProgress } from "../../hooks/useScrollProgress.ts";

/** Fixed top hairline that scales with page scroll progress. */
export default function ScrollProgress() {
  const barRef = useScrollProgress<HTMLDivElement>();

  return (
    <div className="scroll-progress" aria-hidden="true">
      <div ref={barRef} className="scroll-progress-bar" />
    </div>
  );
}
