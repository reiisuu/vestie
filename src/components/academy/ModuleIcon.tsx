import { Dices, Layers, ShieldCheck, type LucideProps } from "lucide-react";
import type { ModuleIcon as IconName } from "../../data/modules.ts";

const ICONS = { dice: Dices, shield: ShieldCheck, layers: Layers } as const;

export default function ModuleIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = ICONS[name];
  return <Icon aria-hidden="true" {...props} />;
}
