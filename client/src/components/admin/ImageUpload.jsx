import { useId, useState } from "react";
import { Star, UploadCloud, X } from "lucide-react";
import SmartImage from "@/components/common/SmartImage";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import { useUploadImageMutation } from "@/services/adminApi";
import { errorMessage } from "@/services/baseQuery";

const MAX_MB = 12;

/**
 * Uploads images and reports their addresses. `onChange` is a state setter; `onBusyChange` tells the
 * form to wait while files are still on their way. With `showMain`, the first image is the cover.
 */
export default function ImageUpload({ images, onChange, onBusyChange, showMain, kind }) {
  const id = useId();
  const [upload] = useUploadImageMutation();
  const [progress, setProgress] = useState(null);
  const [isOver, setIsOver] = useState(false);

  const addFiles = async (files) => {
    if (!files.length || progress) return;
    onBusyChange?.(true);
    // One at a time keeps the chosen order and is gentle on small servers and slow phones.
    for (const [index, file] of files.entries()) {
      setProgress({ current: index + 1, total: files.length });
      if (file.size > MAX_MB * 1024 * 1024) {
        toast({ title: `${file.name} is larger than ${MAX_MB} MB`, variant: "destructive" });
        continue;
      }
      try {
        const url = await upload(kind ? { file, kind } : file).unwrap();
        onChange((current) => [...current, url]);
      } catch (error) {
        toast({ title: `${file.name} was not uploaded`, description: errorMessage(error), variant: "destructive" });
      }
    }
    setProgress(null);
    onBusyChange?.(false);
  };
  const pick = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = ""; // lets the same file be chosen again
    addFiles(files);
  };
  const drop = (event) => {
    event.preventDefault();
    setIsOver(false);
    addFiles(Array.from(event.dataTransfer.files));
  };

  const remove = (index) => onChange((current) => current.filter((_, position) => position !== index));
  const makeMain = (index) => onChange((current) => [current[index], ...current.filter((_, position) => position !== index)]);

  return (
    <div className="space-y-3">
      <label
        htmlFor={id}
        onDragOver={(event) => { event.preventDefault(); setIsOver(true); }}
        onDragLeave={() => setIsOver(false)}
        onDrop={drop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors focus-within:border-ht_primary",
          isOver ? "border-ht_primary bg-orange-50" : "border-gray-300 bg-gray-50 hover:border-gray-400",
          progress && "cursor-wait opacity-70"
        )}
      >
        <UploadCloud className="mb-1 h-8 w-8 text-gray-400" />
        <span className="text-sm font-medium text-gray-700" role="status">{progress ? `Uploading ${progress.current} of ${progress.total}...` : "Tap to choose images, or drop them here"}</span>
        <span className="text-xs text-gray-500">JPG, PNG or WebP, up to {MAX_MB} MB each</span>
        <input id={id} type="file" accept="image/*" multiple disabled={Boolean(progress)} className="sr-only" onChange={pick} />
      </label>

      {images.length > 0 && (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((url, index) => (
            <li key={`${url}-${index}`} className="relative overflow-hidden rounded-lg border border-gray-200 bg-white">
              <SmartImage src={url} alt={`Image ${index + 1}`} size="thumb" className="aspect-square w-full object-cover" />
              <button type="button" onClick={() => remove(index)} aria-label={`Remove image ${index + 1}`} className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"><X className="h-4 w-4" /></button>
              {showMain && index === 0 && <span className="block bg-ht_secondary py-1.5 text-center text-xs font-medium text-white">Main image</span>}
              {showMain && index > 0 && <button type="button" onClick={() => makeMain(index)} className="flex w-full items-center justify-center gap-1 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100"><Star className="h-3 w-3" /> Make main</button>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
