import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 py-16"
    >
      <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">Opening the nook...</p>
    </div>
  );
}
