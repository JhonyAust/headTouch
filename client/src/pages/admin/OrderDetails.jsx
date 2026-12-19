import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import OrderSummary from "@/components/admin/OrderSummary";
import { DataState, PageHeader, Section } from "@/components/admin/ui";
import { shortId } from "@/lib/format";
import { useGetAdminOrderQuery } from "@/services/adminApi";

export default function OrderDetails() {
  const { orderId } = useParams();
  const query = useGetAdminOrderQuery(orderId, { refetchOnMountOrArgChange: true });
  return (
    <>
      <Link to="/admin/orders" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-ht_primary"><ArrowLeft className="h-4 w-4" /> Back to Orders</Link>
      <PageHeader title={`Order #${shortId(orderId)}`} />
      <Section>
        <DataState query={query}>{query.data && <div className="p-4 sm:p-6"><OrderSummary order={query.data} /></div>}</DataState>
      </Section>
    </>
  );
}
