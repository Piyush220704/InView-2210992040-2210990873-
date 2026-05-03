import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <p className="text-2xl font-semibold tracking-tight">Page not found</p>
      <p className="text-sm text-muted-foreground max-w-md">
        The page you are looking for does not exist or has moved.
      </p>
      <Button asChild>
        <Link href={routes.home}>Back to home</Link>
      </Button>
    </div>
  );
}
