import { useId, useState } from "react";
import { ImageIcon, Monitor, Smartphone, Trash2, UploadCloud, X } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";
import { ConfirmDelete, DataState, EmptyState, PageHeader, Section, primaryButton } from "@/components/admin/ui";
import SmartImage from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { plural } from "@/lib/format";
import {
  useAddBannerMutation, useDeleteBannerMutation, useGetAdminBannersQuery, useSetBannerPhoneImageMutation, useUploadImageMutation,
} from "@/services/adminApi";
import { errorMessage } from "@/services/baseQuery";

/** Adds, replaces or removes the narrower picture a banner shows on phones. */
function PhoneVersion({ banner }) {
  const id = useId();
  const [upload, { isLoading: isUploading }] = useUploadImageMutation();
  const [save, { isLoading: isSaving }] = useSetBannerPhoneImageMutation();
  const busy = isUploading || isSaving;

  const setImage = async (mobileImage, message) => {
    try {
      await save({ id: banner._id, mobileImage }).unwrap();
      toast({ title: message });
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };
  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const url = await upload({ file, kind: "banner" }).unwrap();
      await setImage(url, "Phone version saved");
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-slate-50">
        {banner.mobileImage ? (
          <SmartImage src={banner.mobileImage} alt="Phone version" size="thumb" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-gray-300"><Smartphone className="h-5 w-5" /></span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-sm font-medium text-gray-900"><Smartphone className="h-4 w-4 text-gray-400" /> Phone version</p>
        <p className="text-xs text-gray-500">{banner.mobileImage ? "Shown on phones" : "Phones show the wide image, cropped"}</p>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
          <label htmlFor={id} className={`flex cursor-pointer items-center gap-1 text-xs font-semibold text-ht_primary hover:underline ${busy ? "pointer-events-none opacity-50" : ""}`}>
            <UploadCloud className="h-3.5 w-3.5" /> {busy ? "Saving..." : banner.mobileImage ? "Replace" : "Add phone version"}
          </label>
          <input id={id} type="file" accept="image/*" className="sr-only" onChange={pick} disabled={busy} />
          {banner.mobileImage && !busy && (
            <button type="button" onClick={() => setImage("", "Phone version removed")} className="flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline">
              <X className="h-3.5 w-3.5" /> Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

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
        <Section title="Upload New Images" description="Wide images: 2560 × 800 pixels. You can add a phone version (1170 × 750) to each banner below.">
          <div className="space-y-4 p-4 sm:p-5">
            <ImageUpload images={uploads} onChange={setUploads} onBusyChange={setIsBusy} kind="banner" />
            <Button onClick={publish} disabled={isBusy || !uploads.length} className={`h-11 w-full sm:w-auto ${primaryButton}`}>
              {uploads.length ? `Add ${plural(uploads.length, "image")} to homepage` : "Upload Feature Images"}
            </Button>
          </div>
        </Section>

        <Section title="Current Banner Images" description={query.data ? `${plural(banners.length, "image")} on the homepage` : undefined}>
          <DataState query={query} rows={3} isEmpty={!banners.length} empty={<EmptyState icon={ImageIcon} title="No banner images yet" text="Upload your first image to show it on the homepage." />}>
            <ul className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-2">
              {banners.map((banner, index) => (
                <li key={banner._id} className="overflow-hidden rounded-lg border border-gray-200">
                  <SmartImage src={banner.image} alt={`Banner ${index + 1}`} size="medium" className="aspect-[16/5] w-full bg-slate-50 object-cover" />
                  <div className="space-y-3 p-3">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-gray-700"><Monitor className="h-4 w-4 text-gray-400" /> Banner {index + 1}</span>
                      <Button variant="ghost" size="sm" onClick={() => setDeleting(banner)} className="h-10 gap-2 text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /> Delete</Button>
                    </div>
                    <PhoneVersion banner={banner} />
                  </div>
                </li>
              ))}
            </ul>
          </DataState>
        </Section>
      </div>
      <ConfirmDelete target={deleting} title="Delete this banner?" text="It will no longer appear on your homepage." isBusy={isDeleting} onConfirm={confirmDelete} onClose={() => setDeleting(null)} />
    </>
  );
}
