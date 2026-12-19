import { useMemo, useState } from "react";
import { CheckCircle, Copy, Edit, Percent, Plus, Tag, Trash2 } from "lucide-react";
import { ConfirmDelete, DataState, EmptyState, PageHeader, Pagination, SearchField, Section, StatCard, StatGrid, primaryButton, usePagination } from "@/components/admin/ui";
import TextField from "@/components/common/TextField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { formatDate } from "@/lib/format";
import { useDeleteCouponMutation, useGetCouponsQuery, useSaveCouponMutation } from "@/services/adminApi";
import { errorMessage } from "@/services/baseQuery";

const NO_COUPONS = [];
const isExpired = (coupon) => Boolean(coupon.expiryDate) && new Date(coupon.expiryDate) < new Date();
const isUsable = (coupon) => coupon.isActive && !isExpired(coupon);

function StatePill({ coupon }) {
  const [label, color] = isUsable(coupon) ? ["Active", "bg-green-50 text-green-800 ring-green-600/20"] : [isExpired(coupon) ? "Expired" : "Inactive", "bg-gray-50 text-gray-600 ring-gray-500/20"];
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${color}`}>{label}</span>;
}

function CouponCard({ coupon, onEdit, onDelete }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      toast({ title: `${coupon.code} copied` });
    } catch {
      toast({ title: "Could not copy the code", variant: "destructive" });
    }
  };
  return (
    <li className="flex flex-col rounded-lg border border-gray-200 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 truncate font-semibold text-gray-900" title={coupon.name}>{coupon.name}</h3>
        <StatePill coupon={coupon} />
      </div>
      <div className="my-3 flex items-center justify-between gap-2 rounded-md border border-dashed border-gray-300 bg-gray-50 py-1 pl-3 pr-1">
        <span className="min-w-0 break-all font-mono font-bold text-ink">{coupon.code}</span>
        <Button variant="ghost" size="sm" onClick={copy} className="h-10 gap-1.5"><Copy className="h-4 w-4" /> Copy</Button>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-sm">
        <div><dt className="text-xs text-gray-500">Discount</dt><dd className="font-semibold">{coupon.discountPercentage}%</dd></div>
        <div><dt className="text-xs text-gray-500">Expires</dt><dd className="font-medium">{coupon.expiryDate ? formatDate(coupon.expiryDate) : "No expiry"}</dd></div>
        <div><dt className="text-xs text-gray-500">Created</dt><dd className="font-medium">{formatDate(coupon.createdAt)}</dd></div>
      </dl>
      <div className="mt-4 flex gap-2">
        <Button variant="outline" onClick={onEdit} className="flex-1 gap-2"><Edit className="h-4 w-4" /> Edit</Button>
        <Button variant="outline" onClick={onDelete} className="flex-1 gap-2 text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /> Delete</Button>
      </div>
    </li>
  );
}

function CouponForm({ coupon, onClose }) {
  const [form, setForm] = useState({
    name: coupon?.name || "",
    code: coupon?.code || "",
    discountPercentage: coupon?.discountPercentage ?? "",
    expiryDate: coupon?.expiryDate?.split("T")[0] || "",
  });
  const [saveCoupon, { isLoading }] = useSaveCouponMutation();
  const field = (name) => ({ name, value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });

  const submit = async (event) => {
    event.preventDefault();
    try {
      await saveCoupon({ id: coupon?._id, ...form }).unwrap();
      toast({ title: coupon ? "Coupon updated" : "Coupon created" });
      onClose();
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <TextField label="Coupon Name" placeholder="e.g., Summer Sale" required autoComplete="off" {...field("name")} />
      <TextField
        label="Coupon Code" placeholder="e.g., SUMMER20" required autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck="false"
        hint="Customers can type it in capital or small letters"
        name="code" value={form.code} onChange={(event) => setForm({ ...form, code: coupon ? event.target.value : event.target.value.toUpperCase() })}
      />
      <TextField label="Discount Percentage" type="number" inputMode="decimal" min="1" max="100" step="any" placeholder="e.g., 20" required {...field("discountPercentage")} />
      <TextField label="Expiry Date (Optional)" type="date" {...field("expiryDate")} />
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onClose} className="h-11 flex-1">Cancel</Button>
        <Button type="submit" disabled={isLoading} className={`h-11 flex-1 ${primaryButton}`}>{isLoading ? "Saving..." : coupon ? "Update Coupon" : "Create Coupon"}</Button>
      </div>
    </form>
  );
}

export default function Coupons() {
  const query = useGetCouponsQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const coupons = query.data || NO_COUPONS;
  const [deleteCoupon, { isLoading: isDeleting }] = useDeleteCouponMutation();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(undefined); // undefined: closed, null: new coupon
  const [deleting, setDeleting] = useState(null);

  const matching = useMemo(() => {
    const text = search.trim().toLowerCase();
    return text ? coupons.filter((coupon) => `${coupon.name} ${coupon.code}`.toLowerCase().includes(text)) : coupons;
  }, [coupons, search]);
  const pages = usePagination(matching, 12);
  const average = coupons.length ? Math.round(coupons.reduce((sum, coupon) => sum + coupon.discountPercentage, 0) / coupons.length) : 0;

  const confirmDelete = async () => {
    try {
      await deleteCoupon(deleting._id).unwrap();
      toast({ title: "Coupon deleted" });
      setDeleting(null);
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };
  const createButton = <Button onClick={() => setEditing(null)} className={`h-11 gap-2 ${primaryButton}`}><Plus className="h-4 w-4" /> Create Coupon</Button>;

  return (
    <>
      <PageHeader title="Coupons" description="Create and manage discount coupons">{createButton}</PageHeader>
      <StatGrid className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-3">
        <StatCard icon={Tag} label="Total Coupons" value={coupons.length} isLoading={query.isLoading} />
        <StatCard icon={CheckCircle} label="Active Coupons" value={coupons.filter(isUsable).length} isLoading={query.isLoading} />
        <StatCard icon={Percent} label="Avg. Discount" value={`${average}%`} isLoading={query.isLoading} />
      </StatGrid>

      <Section title="All Coupons" action={<SearchField value={search} onChange={setSearch} placeholder="Search name or code" />}>
        <DataState
          query={query}
          isEmpty={!matching.length}
          empty={coupons.length ? <EmptyState icon={Tag} title="No coupons found" text="Try a different name or code." /> : <EmptyState icon={Tag} title="No coupons yet" text="Create your first coupon to offer a discount.">{createButton}</EmptyState>}
        >
          <ul className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-3">
            {pages.visible.map((coupon) => <CouponCard key={coupon._id} coupon={coupon} onEdit={() => setEditing(coupon)} onDelete={() => setDeleting(coupon)} />)}
          </ul>
          <Pagination {...pages} />
        </DataState>
      </Section>

      <Dialog open={editing !== undefined} onOpenChange={(open) => !open && setEditing(undefined)}>
        <DialogContent className="max-w-md overflow-y-auto">
          <DialogTitle className="text-left text-lg font-semibold">{editing ? "Edit Coupon" : "Create New Coupon"}</DialogTitle>
          {editing !== undefined && <CouponForm coupon={editing} onClose={() => setEditing(undefined)} />}
        </DialogContent>
      </Dialog>
      <ConfirmDelete target={deleting} title="Delete this coupon?" text={`Customers will no longer be able to use "${deleting?.code}".`} isBusy={isDeleting} onConfirm={confirmDelete} onClose={() => setDeleting(null)} />
    </>
  );
}
