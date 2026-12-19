import { lazy, Suspense, useEffect, useState } from "react";
import { CalendarClock, Eye, Power, Save, Store, Wrench, X } from "lucide-react";
import { DataState, PageHeader, Section, primaryButton } from "@/components/admin/ui";
import TextField from "@/components/common/TextField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { MAINTENANCE_DEFAULTS } from "@/config";
import { cn } from "@/lib/utils";
import { useGetAdminSettingsQuery, useSaveMaintenanceMutation } from "@/services/adminApi";
import { errorMessage } from "@/services/baseQuery";

const Maintenance = lazy(() => import("@/pages/Maintenance"));

/** "2026-12-24T18:00" in the admin's own time zone, as a date-time field expects. */
function toLocalInput(value) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
const fromLocalInput = (value) => (value ? new Date(value).toISOString() : null);
const formatLaunch = (value) =>
  new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));

export default function Settings() {
  const query = useGetAdminSettingsQuery(undefined, { refetchOnMountOrArgChange: true });
  const saved = query.data?.maintenance;
  const [save, { isLoading: isSaving }] = useSaveMaintenanceMutation();
  const [form, setForm] = useState({ title: "", message: "", launchAt: "" });
  const [confirming, setConfirming] = useState(false);
  const [previewing, setPreviewing] = useState(false);

  useEffect(() => {
    if (saved) setForm({ title: saved.title || "", message: saved.message || "", launchAt: toLocalInput(saved.launchAt) });
  }, [saved]);

  const isOn = Boolean(saved?.enabled);
  const content = { title: form.title.trim(), message: form.message.trim(), launchAt: fromLocalInput(form.launchAt) };
  const isDirty = saved && (content.title !== (saved.title || "") || content.message !== (saved.message || "") || form.launchAt !== toLocalInput(saved.launchAt));

  const commit = async (enabled, successText) => {
    try {
      await save({ enabled, ...content }).unwrap();
      toast({ title: successText });
      setConfirming(false);
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };

  useEffect(() => {
    if (!previewing) return undefined;
    const onKey = (event) => event.key === "Escape" && setPreviewing(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewing]);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <>
      <PageHeader title="Settings" description="Store status and the page shoppers see during maintenance" />

      <DataState query={query} isEmpty={false} rows={3}>
        <div className="grid gap-6 lg:grid-cols-5">
          <Section className="lg:col-span-2">
            <div className={cn("relative h-full overflow-hidden p-6", isOn ? "surface-navy text-white" : "")}>
              <span className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", isOn ? "bg-ht_primary text-white" : "bg-green-50 text-green-700")}>
                {isOn ? <Wrench className="h-6 w-6" /> : <Store className="h-6 w-6" />}
              </span>
              <p className={cn("mt-5 text-xs font-semibold uppercase tracking-[0.18em]", isOn ? "text-white/60" : "text-gray-500")}>Store status</p>
              <h2 className={cn("mt-1 text-2xl font-bold", isOn ? "text-white" : "text-ink")}>{isOn ? "Maintenance mode is on" : "The store is open"}</h2>
              <p className={cn("mt-2 text-sm", isOn ? "text-white/70" : "text-gray-500")}>
                {isOn
                  ? "Shoppers see the coming-soon page and cannot order. You can still use the admin panel."
                  : "Shoppers can browse and order as usual."}
              </p>
              {isOn && saved.launchAt && new Date(saved.launchAt) > new Date() && (
                <p className="mt-3 flex items-center gap-2 text-sm text-white/80"><CalendarClock className="h-4 w-4" /> Countdown to {formatLaunch(saved.launchAt)}</p>
              )}
              <button
                type="button"
                onClick={() => (isOn ? commit(false, "The store is open again") : setConfirming(true))}
                disabled={isSaving}
                className={cn(
                  "mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-base font-semibold transition-all disabled:opacity-60",
                  isOn ? "bg-white text-ink shadow-lg shadow-black/20 hover:bg-orange-50" : primaryButton
                )}
              >
                <Power className="h-4 w-4" /> {isOn ? "Open the store" : "Turn on maintenance mode"}
              </button>
            </div>
          </Section>

          <Section title="Coming-soon page" description="Leave a field empty to use the standard text." className="lg:col-span-3">
            <form
              className="space-y-5 p-4 sm:p-5"
              onSubmit={(event) => {
                event.preventDefault();
                commit(isOn, "Page saved");
              }}
            >
              <TextField label="Headline" placeholder={MAINTENANCE_DEFAULTS.title} maxLength={120} value={form.title} onChange={set("title")} autoComplete="off" />
              <div className="space-y-2">
                <Label htmlFor="maintenance-message">Message</Label>
                <Textarea id="maintenance-message" rows={4} maxLength={600} placeholder={MAINTENANCE_DEFAULTS.message} value={form.message} onChange={set("message")} className="text-base sm:text-sm" />
              </div>
              <div className="space-y-2">
                <TextField
                  label="Opening date and time (optional)"
                  type="datetime-local"
                  value={form.launchAt}
                  onChange={set("launchAt")}
                  hint="Shows a countdown on the page. Leave empty to show “Back very soon”."
                />
                {form.launchAt && <button type="button" onClick={() => setForm((current) => ({ ...current, launchAt: "" }))} className="flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"><X className="h-3 w-3" /> Remove countdown</button>}
              </div>
              <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" onClick={() => setPreviewing(true)} className="h-11 gap-2"><Eye className="h-4 w-4" /> Preview page</Button>
                <Button type="submit" disabled={!isDirty || isSaving} className={`h-11 gap-2 ${primaryButton}`}><Save className="h-4 w-4" /> {isSaving ? "Saving..." : "Save page"}</Button>
              </div>
            </form>
          </Section>
        </div>
      </DataState>

      <Dialog open={confirming} onOpenChange={(open) => !isSaving && setConfirming(open)}>
        <DialogContent className="max-w-sm">
          <div>
            <DialogTitle className="text-lg font-semibold text-gray-900">Close the store for now?</DialogTitle>
            <DialogDescription className="mt-2 text-sm text-gray-600">
              Shoppers will see the coming-soon page within about a minute and new orders will be paused. Orders already placed are not affected.
            </DialogDescription>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setConfirming(false)} disabled={isSaving} className="h-11 flex-1">Cancel</Button>
            <Button onClick={() => commit(true, "Maintenance mode is on")} disabled={isSaving} className={`h-11 flex-1 ${primaryButton}`}>{isSaving ? "Turning on..." : "Turn on"}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {previewing && (
        <div className="fixed inset-0 z-[60] overflow-y-auto" role="dialog" aria-modal="true" aria-label="Preview of the coming-soon page">
          <Suspense fallback={<div className="surface-navy min-h-dvh" />}>
            <Maintenance settings={content} />
          </Suspense>
          <Button onClick={() => setPreviewing(false)} className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[61] h-12 -translate-x-1/2 gap-2 rounded-full bg-white px-6 text-ink shadow-2xl hover:bg-white/90">
            <X className="h-4 w-4" /> Close preview
          </Button>
        </div>
      )}
    </>
  );
}
