import { cn } from "@/lib/utils";
import type { LeadStatus, CookieStatus } from "@/types";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: LeadStatus | CookieStatus;
  className?: string;
}

const leadStatusConfig: Record<LeadStatus, { label: string; variant: "new" | "contacted" | "closing" | "done" | "rejected" }> = {
  NEW: { label: "Mới", variant: "new" },
  CONTACTED: { label: "Đã liên hệ", variant: "contacted" },
  CLOSING: { label: "Đang đóng", variant: "closing" },
  DONE: { label: "Hoàn thành", variant: "done" },
  REJECTED: { label: "Từ chối", variant: "rejected" },
};

const cookieStatusConfig: Record<CookieStatus, { label: string; variant: "live" | "die" | "checkpoint" }> = {
  LIVE: { label: "Hoạt động", variant: "live" },
  DIE: { label: "Die", variant: "die" },
  CHECKPOINT: { label: "Checkpoint", variant: "checkpoint" },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const isLeadStatus = status in leadStatusConfig;
  const config = isLeadStatus
    ? leadStatusConfig[status as LeadStatus]
    : cookieStatusConfig[status as CookieStatus];

  return (
    <Badge variant={config.variant} className={cn("font-medium", className)}>
      {config.label}
    </Badge>
  );
}
