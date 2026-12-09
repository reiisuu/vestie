import { CalendarPlus } from "lucide-react";
import { DEPOSIT } from "../data/assets.ts";
import { formatPeso } from "../lib/format.ts";

interface Props {
  month: number;
  onClick: () => void;
}

export default function NextPaydayButton({ month, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 px-6 py-4 text-lg font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:w-auto"
    >
      <CalendarPlus className="size-6" aria-hidden="true" />
      Next Payday
      <span className="text-sm font-normal text-brand-50">
        (month {month + 1}, +{formatPeso(DEPOSIT)})
      </span>
    </button>
  );
}
