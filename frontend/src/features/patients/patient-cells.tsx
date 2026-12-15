import { Badge, toneFor } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { capitalize } from "@/lib/format";
import type { Patient } from "@/lib/types";

export function PatientIdentity({ patient: p }: { patient: Patient }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={p.name} />
      <div className="min-w-0">
        <p className="truncate font-medium text-slate-900">{p.name}</p>
        <p className="truncate text-xs text-slate-500">
          {p.age} {p.age === 1 ? "yr" : "yrs"} · {capitalize(p.gender)}
        </p>
      </div>
    </div>
  );
}

export function ConditionBadge({ condition }: { condition: string }) {
  return <Badge tone={toneFor(condition)}>{condition}</Badge>;
}

export function PatientContact({ patient: p }: { patient: Patient }) {
  return (
    <div className="min-w-0 text-sm">
      <p className="whitespace-nowrap text-slate-700 tabular-nums">{p.phone}</p>
      {p.email && <p className="truncate text-xs text-slate-500">{p.email}</p>}
    </div>
  );
}
