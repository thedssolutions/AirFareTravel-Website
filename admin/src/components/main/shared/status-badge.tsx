import { Badge } from "@/components/ui/badge";
import type { ProductAvailability, ProductStatus, PublishStatus } from "@/lib/domain/types";
import type { BlogVisibility } from "@/lib/domain/blog";
import type { CustomerStatus } from "@/lib/domain/customer";
import type { OrderStatus, PaymentStatus } from "@/lib/domain/order";

type StatusValue =
  | PublishStatus
  | ProductStatus
  | ProductAvailability
  | BlogVisibility
  | CustomerStatus
  | OrderStatus
  | PaymentStatus;
type BadgeColor = "success" | "warning" | "error" | "info" | "primary";

const STATUS_STYLE: Record<StatusValue, { label: string; color: BadgeColor }> = {
  PUBLISHED: { label: "Published", color: "success" },
  DRAFT: { label: "Draft", color: "warning" },
  ACTIVE: { label: "Active", color: "success" },
  INACTIVE: { label: "Inactive", color: "error" },
  IN_STOCK: { label: "In stock", color: "success" },
  LIMITED: { label: "Limited", color: "warning" },
  OUT_OF_STOCK: { label: "Out of stock", color: "error" },
  ON_REQUEST: { label: "On request", color: "info" },
  VISIBLE: { label: "Visible", color: "success" },
  HIDDEN: { label: "Hidden", color: "warning" },
  BLOCKED: { label: "Blocked", color: "error" },
  PENDING: { label: "Pending", color: "warning" },
  CONFIRMED: { label: "Confirmed", color: "info" },
  PROCESSING: { label: "Processing", color: "primary" },
  COMPLETED: { label: "Completed", color: "success" },
  CANCELLED: { label: "Cancelled", color: "error" },
  UNPAID: { label: "Unpaid", color: "warning" },
  PARTIALLY_PAID: { label: "Partially paid", color: "info" },
  PAID: { label: "Paid", color: "success" },
  REFUNDED: { label: "Refunded", color: "primary" },
};

interface StatusBadgeProps {
  value: StatusValue;
}

export default function StatusBadge({ value }: StatusBadgeProps) {
  const style = STATUS_STYLE[value];
  return (
    <Badge variant="light" color={style.color}>
      {style.label}
    </Badge>
  );
}
