import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/catalog";

const STATUS_CLASSES: Record<OrderStatus, string> = {
  pending: "bg-sand text-ink",
  processing: "bg-[#dde4ee] text-[#3d5772]",
  shipped: "bg-[#e6dff0] text-[#5a4a7a]",
  delivered: "bg-olive/20 text-olive",
  cancelled: "bg-clay/10 text-clay-dark",
};

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className={`status-pill ${STATUS_CLASSES[status]}`}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
