import { useMemo, useState } from "react";
import { AlertTriangle, Edit, Package, PackageCheck, Plus, Trash2, Wallet } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ProductForm from "@/components/admin/ProductForm";
import { ConfirmDelete, DataState, EmptyState, FilterTabs, PageHeader, Pagination, SearchField, Section, StatCard, StatGrid, primaryButton, usePagination } from "@/components/admin/ui";
import SmartImage from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { LOW_STOCK, categories, categoryLabels } from "@/config";
import { discountPercent, sellingPrice, taka } from "@/lib/format";
import { useDeleteProductMutation, useGetAdminProductsQuery } from "@/services/adminApi";
import { availableImages } from "@/lib/image";
import { errorMessage } from "@/services/baseQuery";

const NO_PRODUCTS = [];
const isLow = (product) => product.totalStock > 0 && product.totalStock <= LOW_STOCK;
const hasNoPhoto = (product) => !availableImages(product.images).length;
const isOut = (product) => !(product.totalStock > 0);

function ProductCard({ product, onEdit, onDelete }) {
  const percent = discountPercent(product);
  const stockText = isOut(product) ? "Out of stock" : `${product.totalStock} in stock`;
  const stockColor = isOut(product) ? "text-red-600" : isLow(product) ? "text-amber-700" : "text-gray-600";
  return (
    <li className="flex min-w-0 gap-3 rounded-lg border border-gray-200 bg-white p-3 sm:flex-col sm:p-0">
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded bg-gray-100 sm:aspect-[4/3] sm:h-auto sm:w-full sm:rounded-b-none sm:rounded-t-lg">
        <SmartImage src={product.images?.[0]} alt={product.title} size="thumb" className="h-full w-full object-cover" />
        {percent > 0 && <span className="absolute left-1.5 top-1.5 rounded bg-green-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">{percent}% off</span>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col sm:p-4 sm:pt-1">
        <p className="text-xs text-gray-500">{categoryLabels[product.category] || product.category || "Uncategorized"}</p>
        <h3 className="truncate text-sm font-semibold text-gray-900" title={product.title}>{product.title}</h3>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold text-gray-900">{taka(sellingPrice(product))}</span>
          {product.salePrice > 0 && <span className="text-xs text-gray-400 line-through">{taka(product.price)}</span>}
          <span className={`text-xs font-medium sm:ml-auto ${stockColor}`}>{stockText}</span>
        </div>
        {hasNoPhoto(product) && <p className="mt-1 text-xs font-medium text-amber-700">Photo needed</p>}
        <div className="mt-2 flex gap-2 sm:mt-4">
          <Button variant="outline" size="sm" onClick={onEdit} className="h-10 flex-1 gap-2"><Edit className="h-4 w-4" /> Edit</Button>
          <Button variant="outline" size="icon" onClick={onDelete} aria-label={`Delete ${product.title}`} className="text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>
    </li>
  );
}

export default function Products() {
  const query = useGetAdminProductsQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const products = query.data || NO_PRODUCTS;
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [filter, setFilter] = useState(searchParams.get("stock") === "low" ? "low" : "all");
  // ?new=1 (from the dashboard) opens an empty form straight away.
  const [editing, setEditing] = useState(searchParams.get("new") ? null : undefined);
  const [deleting, setDeleting] = useState(null);

  const inStock = products.filter((product) => product.totalStock > 0).length;
  const inventoryValue = products.reduce((sum, product) => sum + (product.price || 0) * (product.totalStock || 0), 0);

  const filters = useMemo(
    () =>
      [
        { id: "all", label: "All", test: () => true },
        ...categories.map(({ id, label }) => ({ id, label, test: (product) => product.category === id })),
        { id: "low", label: "Low Stock", test: isLow },
        { id: "out", label: "Out of Stock", test: isOut },
        { id: "nophoto", label: "No Photo", test: hasNoPhoto },
      ].map((entry) => ({ ...entry, count: products.filter(entry.test).length })),
    [products]
  );
  const matching = useMemo(() => {
    const text = search.trim().toLowerCase();
    const { test } = filters.find((entry) => entry.id === filter);
    return products.filter((product) => test(product) && (!text || product.title?.toLowerCase().includes(text)));
  }, [products, filters, filter, search]);
  const pages = usePagination(matching, 20);

  const confirmDelete = async () => {
    try {
      await deleteProduct(deleting._id).unwrap();
      toast({ title: "Product deleted" });
      setDeleting(null);
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };
  const addButton = <Button onClick={() => setEditing(null)} className={`h-11 gap-2 ${primaryButton}`}><Plus className="h-4 w-4" /> Add New Product</Button>;
  const empty = products.length
    ? <EmptyState icon={Package} title="No products found" text="Try another filter or search." />
    : <EmptyState icon={Package} title="No products yet" text="Add your first product to start selling.">{addButton}</EmptyState>;

  return (
    <>
      <PageHeader title="Products" description="Manage your entire product catalog">{addButton}</PageHeader>
      <StatGrid>
        <StatCard icon={Package} label="Total Products" value={products.length} isLoading={query.isLoading} />
        <StatCard icon={PackageCheck} label="In Stock" value={inStock} isLoading={query.isLoading} />
        <StatCard icon={AlertTriangle} label="Low Stock" value={products.filter(isLow).length} note={`${LOW_STOCK} or fewer left`} isLoading={query.isLoading} />
        <StatCard icon={Wallet} label="Inventory Value" value={taka(inventoryValue)} isLoading={query.isLoading} />
      </StatGrid>

      <Section>
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:px-5 xl:flex-row xl:items-center xl:justify-between">
          <FilterTabs label="Filter products" options={filters} value={filter} onChange={setFilter} />
          <SearchField value={search} onChange={setSearch} placeholder="Search products" />
        </div>
        <DataState query={query} isEmpty={!matching.length} empty={empty}>
          <ul className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 xl:grid-cols-4">
            {pages.visible.map((product) => <ProductCard key={product._id} product={product} onEdit={() => setEditing(product)} onDelete={() => setDeleting(product)} />)}
          </ul>
          <Pagination {...pages} />
        </DataState>
      </Section>

      <ProductForm product={editing} onClose={() => setEditing(undefined)} />
      <ConfirmDelete target={deleting} title="Delete this product?" text={`"${deleting?.title}" will be removed from your store. This cannot be undone.`} isBusy={isDeleting} onConfirm={confirmDelete} onClose={() => setDeleting(null)} />
    </>
  );
}
