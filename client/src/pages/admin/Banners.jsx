import { useState } from "react";
import { ImageIcon, Trash2 } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";
import { ConfirmDelete, DataState, EmptyState, PageHeader, Section, primaryButton } from "@/components/admin/ui";
import SmartImage from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { plural } from "@/lib/format";
import { useAddBannerMutation, useDeleteBannerMutation, useGetAdminBannersQuery } from "@/services/adminApi";
import { errorMessage } from "@/services/baseQuery";

export default function Banners() {
  const query = useGetAdminBannersQuery(undefined, { refetchOnMountOrArgChange: true });
  const banners = query.data || [];
  const [addBanner] = useAddBannerMutation();
  const [deleteBanner, { isLoading: isDeleting }] = useDeleteBannerMutation();
  const [uploads, setUploads] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const publish = async () => {
    setIsBusy(true);
    try {
      for (const image of uploads) {
        await addBanner(image).unwrap();
        setUploads((current) => current.filter((entry) => entry !== image));
      }
      toast({ title: "Homepage banner updated" });
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    } finally {
      setIsBusy(false);
    }
  };
  const confirmDelete = async () => {
    try {
      await deleteBanner(deleting._id).unwrap();
      toast({ title: "Image deleted" });
      setDeleting(null);
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <>
      <PageHeader title="Feature Images" description="Banner images on your homepage" />
      <div className="space-y-6">
        <Section title="Upload New Images" description="Wide images look best, for example 1600 × 670 pixels">
          <div className="space-y-4 p-4 sm:p-5">
            <ImageUpload images={uploads} onChange={setUploads} onBusyChange={setIsBusy} />
            <Button onClick={publish} disabled={isBusy || !uploads.length} className={`h-11 w-full sm:w-auto ${primaryButton}`}>
              {uploads.length ? `Add ${plural(uploads.length, "image")} to homepage` : "Upload Feature Images"}
            </Button>
          </div>
        </Section>

        <Section title="Current Banner Images" description={query.data ? `${plural(banners.length, "image")} on the homepage` : undefined}>
          <DataState query={query} rows={3} isEmpty={!banners.length} empty={<EmptyState icon={ImageIcon} title="No banner images yet" text="Upload your first image to show it on the homepage." />}>
            <ul className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
              {banners.map((banner, index) => (
                <li key={banner._id} className="overflow-hidden rounded-lg border border-gray-200">
                  <SmartImage src={banner.image} alt={`Banner ${index + 1}`} size="medium" className="aspect-[16/9] w-full object-cover" />
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-sm font-medium text-gray-700">Banner {index + 1}</span>
                    <Button variant="ghost" size="sm" onClick={() => setDeleting(banner)} className="h-10 gap-2 text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /> Delete</Button>
                  </div>
                </li>
              ))}
            </ul>
          </DataState>
        </Section>
      </div>
      <ConfirmDelete target={deleting} title="Delete this image?" text="It will no longer appear on your homepage." isBusy={isDeleting} onConfirm={confirmDelete} onClose={() => setDeleting(null)} />
    </>
  );
}
