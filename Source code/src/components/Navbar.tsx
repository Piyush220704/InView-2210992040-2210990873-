"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ModeToggle } from "./ModeToggle";
import { MonitorPlay } from "lucide-react";
import { SignedIn, UserButton } from "@clerk/nextjs";
import DashboardBtn from "./DashboardBtn";
import { cn } from "@/lib/utils";
import { routes } from "@/lib/routes";

function Navbar() {
  const pathname = usePathname();
  const isMeetingRoute = pathname.startsWith(routes.meetingPrefix);

  return (
    <nav
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/85",
        isMeetingRoute ? "border-border shadow-sm" : "border-border/60"
      )}
    >
      <div
        className={cn(
          "mx-auto flex w-full items-center gap-2",
          isMeetingRoute
            ? "h-16 max-w-none px-2.5 sm:px-4 md:px-6"
            : "h-16 max-w-7xl px-4 sm:px-6 lg:px-8"
        )}
      >
        <Link
          href={routes.home}
          className={cn(
            "flex min-w-0 shrink items-center gap-2 sm:gap-3 group",
            isMeetingRoute ? "mr-1 sm:mr-4" : "mr-4 sm:mr-6"
          )}
        >
          <div
            className={cn(
              "flex shrink-0 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/30 shadow-sm transition-transform group-hover:scale-[1.02]",
              isMeetingRoute ? "size-9 sm:size-10" : "size-10"
            )}
          >
            <MonitorPlay
              className={cn("text-primary", isMeetingRoute ? "size-[1.15rem] sm:size-5" : "size-5")}
              strokeWidth={2.25}
            />
          </div>
          <span
            className={cn(
              "truncate font-semibold font-mono tracking-tight text-primary",
              isMeetingRoute ? "hidden min-[420px]:inline text-base sm:text-xl" : "text-xl"
            )}
          >
            InView
          </span>
        </Link>

        <SignedIn>
          <div
            className={cn(
              "ml-auto flex min-w-0 shrink-0 items-center",
              isMeetingRoute ? "gap-1 sm:gap-2" : "gap-2 sm:gap-3"
            )}
          >
            <DashboardBtn compact={isMeetingRoute} />
            <ModeToggle />
            <UserButton
              appearance={{
                elements: {
                  avatarBox: cn(
                    "ring-2 ring-border/80 shadow-sm",
                    isMeetingRoute ? "size-8 sm:size-9" : "size-9"
                  ),
                },
              }}
            />
          </div>
        </SignedIn>
      </div>
    </nav>
  );
}

export default Navbar;
