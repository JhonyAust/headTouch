import { useEffect, useState } from "react";
import { readSaved } from "@/lib/persist";
import { useGetStoreSettingsQuery } from "@/services/api";

/**
 * The maintenance switch set in the admin panel. The answer saved on the last visit is used until
 * the new one arrives, so returning visitors never see the shop flash first. While the store is
 * closed it is checked every minute, so visitors see the shop again as soon as it reopens.
 */
export function useMaintenance() {
  const [closed, setClosed] = useState(() => Boolean(readSaved("settings")?.maintenance?.enabled));
  const query = useGetStoreSettingsQuery(undefined, { refetchOnMountOrArgChange: 60, pollingInterval: closed ? 60_000 : 0 });
  const maintenance = (query.data ?? readSaved("settings"))?.maintenance;
  const isClosed = Boolean(maintenance?.enabled);

  useEffect(() => setClosed(isClosed), [isClosed]);
  return { maintenance, isClosed };
}
