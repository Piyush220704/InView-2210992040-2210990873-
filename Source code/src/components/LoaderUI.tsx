import { Loader2 } from "lucide-react";

function LoaderUI() {
  return (
    <div className="h-[calc(100vh-4rem-1px)] flex flex-col items-center justify-center gap-4">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-primary/15" />
        <Loader2 className="relative h-10 w-10 animate-spin text-primary" strokeWidth={2.25} />
      </div>
      <p className="text-sm text-muted-foreground">Loading…</p>
    </div>
  );
}

export default LoaderUI;
