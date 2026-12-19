import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LoadError({ title = "Could not load this", onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center" role="alert">
      <WifiOff className="h-10 w-10 text-gray-300" />
      <p className="font-semibold text-gray-800">{title}</p>
      <p className="text-sm text-gray-500">Please check your connection and try again.</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
