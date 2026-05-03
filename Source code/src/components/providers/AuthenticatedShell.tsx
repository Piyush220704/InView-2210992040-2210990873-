"use client";

import { RedirectToSignIn, SignedIn, SignedOut, useAuth } from "@clerk/nextjs";
import Navbar from "@/components/Navbar";
import { useMutation } from "convex/react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import { cn } from "@/lib/utils";
import { routes } from "@/lib/routes";

export default function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth();
  const pathname = usePathname();
  const ensureCurrentUser = useMutation(api.users.ensureCurrentUser);

  const isMeetingRoute = pathname.startsWith(routes.meetingPrefix);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    ensureCurrentUser({}).catch((err) => {
      console.error(
        "ensureCurrentUser failed:",
        err,
        "Verify Clerk JWT template `convex`, convex/auth.config.ts domain, and run `npx convex dev`."
      );
    });
  }, [isLoaded, isSignedIn, ensureCurrentUser]);

  return (
    <>
      <SignedIn>
        <div className="min-h-screen overflow-x-hidden flex flex-col">
          <Navbar />
          <main
            className={cn(
              "w-full flex-1 box-border",
              isMeetingRoute ? "max-w-none px-0" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
            )}
          >
            {children}
          </main>
        </div>
      </SignedIn>

      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
}
