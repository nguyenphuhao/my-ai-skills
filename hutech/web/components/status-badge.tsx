import { STATUS_LABEL, type Status } from "@/lib/schema";
import { cn } from "@/lib/utils";

const tone: Record<Status, string> = {
  pending: "bg-st-pending text-st-pending-fg",
  approved: "bg-st-approved text-st-approved-fg",
  rejected: "bg-st-rejected text-st-rejected-fg",
  needs_revision: "bg-st-needs-revision text-st-needs-revision-fg",
  applied: "bg-st-applied text-st-applied-fg",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex h-5 shrink-0 items-center rounded-full px-2 text-xs font-medium", tone[status])}>
      {STATUS_LABEL[status]}
    </span>
  );
}
