"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { LayoutDashboard } from "lucide-react";
import { useUserRole } from "@/hooks/useUserRole";
import { routes } from "@/lib/routes";
type DashboardBtnProps = {
  compact?: boolean;
};

function DashboardBtn({ compact = false }: DashboardBtnProps) {
  const { isCandidate, isLoading } = useUserRole();

  if (isCandidate || isLoading) return null;

  if (compact) {
    return (
      <Link href={routes.dashboard} title="Dashboard" aria-label="Dashboard">
        <Button type="button" variant="outline" size="icon" className="size-9 shrink-0 border-border/80 shadow-sm">
          <LayoutDashboard className="size-4" strokeWidth={2} />
        </Button>
      </Link>
    );
  }

  return (
    <Link href={routes.dashboard}>
      <Button variant="outline" size="sm" className="gap-2 font-medium border-border/80 shadow-sm">
        <LayoutDashboard className="size-4" strokeWidth={2} />
        Dashboard
      </Button>
    </Link>
  );
}

export default DashboardBtn;
