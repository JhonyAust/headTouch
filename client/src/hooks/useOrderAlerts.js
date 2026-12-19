import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { io } from "socket.io-client";
import { toast } from "@/components/ui/use-toast";
import { taka } from "@/lib/format";
import { api } from "@/services/api";
import { API_URL } from "@/services/baseQuery";

const MAX_ALERTS = 20;

/** Short two-note chime made by the browser, so no sound file is needed. */
function chime() {
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1175].forEach((frequency, index) => {
      const start = context.currentTime + index * 0.15;
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.12, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      tone.connect(volume).connect(context.destination);
      tone.start(start);
      tone.stop(start + 0.3);
    });
    setTimeout(() => context.close(), 1000);
  } catch {
    /* sound is optional */
  }
}

/** Live notifications about new orders, for as long as the admin panel is open. */
export function useOrderAlerts() {
  const dispatch = useDispatch();
  const [alerts, setAlerts] = useState([]);
  const [status, setStatus] = useState("connecting");

  useEffect(() => {
    const socket = io(API_URL, { withCredentials: true, reconnectionDelayMax: 10_000 });
    let hasConnected = false;
    const refresh = () => dispatch(api.util.invalidateTags(["AdminOrder", "AdminProduct"]));

    socket.on("connect", () => {
      setStatus("connected");
      if (hasConnected) refresh(); // picks up orders placed while the connection was down
      hasConnected = true;
    });
    socket.on("disconnect", () => setStatus("connecting"));
    socket.on("connect_error", (error) => setStatus(error.message === "unauthorized" ? "offline" : "connecting"));
    socket.on("newOrderPlaced", (order) => {
      setAlerts((current) => [order, ...current.filter((entry) => entry._id !== order._id)].slice(0, MAX_ALERTS));
      refresh();
      toast({ title: "New order received", description: taka(order.totalAmount) });
      chime();
    });
    return () => socket.disconnect();
  }, [dispatch]);

  const dismiss = useCallback((id) => setAlerts((current) => (id ? current.filter((entry) => entry._id !== id) : [])), []);
  return { alerts, status, dismiss };
}
