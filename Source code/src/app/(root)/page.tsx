"use client";

import ActionCard from "@/components/ActionCard";
import { QUICK_ACTIONS } from "@/constants";
import { useUserRole } from "@/hooks/useUserRole";
import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import { useRouter } from "next/navigation";
import MeetingModal from "@/components/MeetingModal";
import LoaderUI from "@/components/LoaderUI";
import { CalendarDays, Loader2, Sparkles } from "lucide-react";
import MeetingCard from "@/components/MeetingCard";
import { routes } from "@/lib/routes";

export default function Home() {
  const router = useRouter();

  const { isInterviewer, isLoading } = useUserRole();
  const interviews = useQuery(api.interviews.getMyInterviews);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"start" | "join">();

  const handleQuickAction = (title: string) => {
    switch (title) {
      case "New Call":
        setModalType("start");
        setShowModal(true);
        break;
      case "Join Interview":
        setModalType("join");
        setShowModal(true);
        break;
      case "Schedule":
        router.push(routes.schedule);
        break;
      case "Recordings":
        router.push(routes.recordings);
        break;
      default:
        break;
    }
  };

  if (isLoading) return <LoaderUI />;

  return (
    <div className="w-full p-6">
      <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-card via-card to-emerald-500/[0.06] p-8 shadow-sm mb-10">
        <Sparkles
          className="pointer-events-none absolute -right-2 -top-2 size-28 text-emerald-500/15 dark:text-emerald-400/10"
          strokeWidth={1}
        />
        <div className="pointer-events-none absolute bottom-0 left-1/3 size-40 rounded-full bg-violet-500/[0.06] blur-2xl" />
        <div className="relative flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-6">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 text-emerald-700 ring-1 ring-emerald-500/25 dark:from-emerald-500/20 dark:text-emerald-400">
            <CalendarDays className="size-6" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-emerald-700 via-primary to-teal-600 bg-clip-text text-transparent dark:from-emerald-400 dark:via-emerald-300 dark:to-teal-400">
              Welcome back
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl leading-relaxed">
              {isInterviewer
                ? "Run interviews, review candidates, and keep your pipeline moving."
                : "See what's scheduled and join when it's time."}
            </p>
          </div>
        </div>
      </div>

      {isInterviewer ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {QUICK_ACTIONS.map((action) => (
              <ActionCard
                key={action.title}
                action={action}
                onClick={() => handleQuickAction(action.title)}
              />
            ))}
          </div>

          <MeetingModal
            isOpen={showModal}
            onClose={() => setShowModal(false)}
            title={modalType === "join" ? "Join Meeting" : "Start Meeting"}
            isJoinMeeting={modalType === "join"}
          />
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/20 dark:text-sky-400">
              <CalendarDays className="size-5" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Your interviews</h2>
              <p className="text-muted-foreground text-sm mt-0.5">
                Scheduled sessions you can join from here
              </p>
            </div>
          </div>

          <div className="mt-8">
            {interviews === undefined ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Loader2 className="h-9 w-9 animate-spin text-primary" strokeWidth={2} />
                <p className="text-sm text-muted-foreground">Fetching your schedule…</p>
              </div>
            ) : interviews.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {interviews.map((interview) => (
                  <MeetingCard key={interview._id} interview={interview} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-violet-500/25 bg-gradient-to-b from-muted/40 to-violet-500/[0.04] py-16 px-6 text-center">
                <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-700 ring-1 ring-violet-500/20 dark:text-violet-400">
                  <CalendarDays className="size-7" strokeWidth={1.75} />
                </div>
                <p className="font-medium text-foreground">No interviews yet</p>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                  When your interviewer schedules a session, it will show up here.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
