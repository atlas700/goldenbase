import { T } from "gt-next";
import { Badge } from "@/components/ui/badge";

export function PurchaseStatus({ status }: { status: "draft" | "ordered" | "partially_received" | "received" | "cancelled" }) {
  return <Badge className={status === "received" ? "bg-success/8 text-success" : status === "partially_received" ? "bg-primary/10 text-primary" : undefined}>
    {status === "draft" ? <T>Draft</T> : status === "ordered" ? <T>Ordered</T> : status === "partially_received" ? <T>Partially received</T> : status === "received" ? <T>Received</T> : <T>Cancelled</T>}
  </Badge>;
}
