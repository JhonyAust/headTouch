import { CheckCircle, Clock, XCircle } from "lucide-react";
import { orderStatusLabel } from "@/config";
import { cn } from "@/lib/utils";

const STYLES = {
  pending: "bg-amber-50 text-amber-800 ring-amber-600/20",
  confirmed: "bg-blue-50 text-blue-800 ring-blue-600/20",
  inProcess: "bg-indigo-50 text-indigo-800 ring-indigo-600/20",
  inShipping: "bg-sky-50 text-sky-800 ring-sky-600/20",
  delivered: "bg-green-50 text-green-800 ring-green-600/20",
  rejected: "bg-red-50 text-red-800 ring-red-600/20",
};

export default function StatusBadge({ status, className }) {
  const Icon = status === "delivered" ? CheckCircle : status === "rejected" ? XCircle : Clock;
  return (
    <span className={cn("inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", STYLES[status] || "bg-gray-50 text-gray-700 ring-gray-500/20", className)}>
      <Icon className="h-3.5 w-3.5" /> {orderStatusLabel(status)}
    </span>
  );
}
