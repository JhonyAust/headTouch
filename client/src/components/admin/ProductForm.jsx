import { useState } from "react";
import TextField from "@/components/common/TextField";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { categories } from "@/config";
import { availableImages } from "@/lib/image";
import { useSaveProductMutation } from "@/services/adminApi";
import { errorMessage } from "@/services/baseQuery";
import ImageUpload from "./ImageUpload";
import { primaryButton } from "./ui";

const text = (value) => (value === undefined || value === null ? "" : String(value));
const toForm = (product) => ({
  title: text(product?.title),
  description: text(product?.description),
  category: text(product?.category),
  price: text(product?.price),
  salePrice: product?.salePrice ? text(product.salePrice) : "",
  totalStock: text(product?.totalStock),
});

function problemWith(form, images, lostCount) {
  const stock = Number(form.totalStock);
  if (!images.length && !lostCount) return "Add at least one image";
  if (!form.title.trim()) return "Enter a title";
  if (!form.description.trim()) return "Enter a description";
  if (!form.category) return "Choose a category";
  if (!(Number(form.price) > 0)) return "Enter a price";
  if (form.salePrice && Number(form.salePrice) > Number(form.price)) return "The sale price cannot be higher than the price";
  if (form.totalStock === "" || !Number.isInteger(stock) || stock < 0) return "Enter the total stock as a whole number";
  return null;
}

function FormBody({ product, onClose }) {
  const [form, setForm] = useState(() => toForm(product));
  const [images, setImages] = useState(() => availableImages(product?.images));
  const lostCount = (product?.images?.length || 0) - availableImages(product?.images).length;
  const [isUploading, setIsUploading] = useState(false);
  const [saveProduct, { isLoading }] = useSaveProductMutation();
  const field = (name) => ({ name, value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  const submitLabel = isUploading ? "Uploading images..." : isLoading ? "Saving..." : product ? "Update Product" : "Add Product";

  const submit = async (event) => {
    event.preventDefault();
    const problem = problemWith(form, images, lostCount);
    if (problem) return toast({ title: problem, variant: "destructive" });
    try {
      await saveProduct({ id: product?._id, ...form, ...((images.length || !lostCount) && { images }) }).unwrap();
      toast({ title: product ? "Product updated" : "Product added" });
      onClose();
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <div>
          <p className="mb-2 text-sm font-medium">Images</p>
          {lostCount > 0 && !images.length && <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">The old photos of this product are no longer available. Add new ones here.</p>}
          <ImageUpload images={images} onChange={setImages} onBusyChange={setIsUploading} showMain />
        </div>
        <TextField label="Title" placeholder="Enter product title" autoComplete="off" {...field("title")} />
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={6} placeholder="Enter product description" {...field("description")} />
          <p className="text-xs text-gray-500">You can use basic HTML such as &lt;b&gt;, &lt;i&gt; and links.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={form.category} onValueChange={(category) => setForm({ ...form, category })}>
            <SelectTrigger id="category" className="h-11"><SelectValue placeholder="Choose a category" /></SelectTrigger>
            <SelectContent>{categories.map(({ id, label }) => <SelectItem key={id} value={id}>{label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Price (৳)" type="number" inputMode="decimal" min="0" step="any" placeholder="0" {...field("price")} />
          <TextField label="Sale Price (৳)" type="number" inputMode="decimal" min="0" step="any" placeholder="Optional" hint="Leave empty for no sale" {...field("salePrice")} />
        </div>
        <TextField label="Total Stock" type="number" inputMode="numeric" min="0" step="1" placeholder="0" {...field("totalStock")} />
      </div>
      <div className="flex gap-3 border-t border-gray-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
        <Button type="button" variant="outline" onClick={onClose} className="h-11 flex-1">Cancel</Button>
        <Button type="submit" disabled={isLoading || isUploading} className={`h-11 flex-1 ${primaryButton}`}>{submitLabel}</Button>
      </div>
    </form>
  );
}

/** `product` is undefined when closed, null for a new product, and the record itself when editing. */
export default function ProductForm({ product, onClose }) {
  const isOpen = product !== undefined;
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex h-dvh w-full flex-col gap-0 p-0 sm:max-w-xl">
        <div className="border-b border-gray-200 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
          <SheetTitle className="pr-8 text-left text-lg font-semibold">{product ? "Edit Product" : "Add New Product"}</SheetTitle>
        </div>
        {isOpen && <FormBody key={product?._id || "new"} product={product} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  );
}
