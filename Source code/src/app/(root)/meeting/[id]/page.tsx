"use client";

import LoaderUI from "@/components/LoaderUI";
import MeetingRoom from "@/components/MeetingRoom";
import MeetingSetup from "@/components/MeetingSetup";
import { MEETING_ENDED_ERROR_CODE } from "@/constants";
import useGetCallById from "@/hooks/useGetCallById";
import { formatUnknownError } from "@/lib/errors";
import { api } from "../../../../../convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { StreamCall, StreamTheme } from "@stream-io/video-react-sdk";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { Home, Link2Off, PhoneOff, Unplug } from "lucide-react";

function MeetingPage() {
  const { id } = useParams();
  const { isLoaded } = useUser();

  const streamCallId = useMemo(() => {
    if (id === undefined) return "";
    return Array.isArray(id) ? id[0] : id;
  }, [id]);

  const { call, isCallLoading } = useGetCallById(id);
  const ensureMeetingInterview = useMutation(api.interviews.ensureMeetingInterview);
  const [isInterviewSyncComplete, setIsInterviewSyncComplete] = useState(false);
  const [meetingEndedFromEnsure, setMeetingEndedFromEnsure] = useState(false);

  const interview = useQuery(
    api.interviews.getInterviewByStreamCallId,
    streamCallId ? { streamCallId } : "skip"
  );

  const [isSetupComplete, setIsSetupComplete] = useState(false);

  const isMeetingClosed =
    interview?.status === "completed" || meetingEndedFromEnsure;

  useEffect(() => {
    setIsInterviewSyncComplete(false);
    setMeetingEndedFromEnsure(false);
    setIsSetupComplete(false);
  }, [streamCallId]);

  useEffect(() => {
    if (!streamCallId || !isLoaded) return;
    if (interview?.status === "completed") {
      setIsInterviewSyncComplete(true);
      return;
    }
    let cancelled = false;
    void ensureMeetingInterview({ streamCallId })
      .catch((error: unknown) => {
        if (formatUnknownError(error).includes(MEETING_ENDED_ERROR_CODE)) {
          setMeetingEndedFromEnsure(true);
        } else {
          console.error("ensureMeetingInterview:", error);
        }
      })
      .finally(() => {
        if (!cancelled) setIsInterviewSyncComplete(true);
      });
    return () => {
      cancelled = true;
    };
  }, [streamCallId, isLoaded, interview?.status, ensureMeetingInterview]);

  if (!isLoaded) return <LoaderUI />;

  if (isMeetingClosed) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-6 px-4 text-center bg-gradient-to-b from-background to-muted/30">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/25 dark:text-rose-400">
          <PhoneOff className="size-8" strokeWidth={1.75} />
        </div>
        <div className="space-y-2 max-w-md">
          <p className="text-2xl font-semibold tracking-tight">This meeting has ended</p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            The host ended this session. This link cannot be used again. Ask for a new invite if
            you still need to connect.
          </p>
        </div>
        <Button asChild>
          <Link href={routes.home} className="gap-2">
            <Home className="size-4" />
            Back to home
          </Link>
        </Button>
      </div>
    );
  }

  if (isCallLoading || !isInterviewSyncComplete) return <LoaderUI />;

  if (!streamCallId) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-6 px-4 bg-gradient-to-b from-background to-muted/30">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-800 ring-1 ring-amber-500/25 dark:text-amber-400">
          <Link2Off className="size-7" strokeWidth={1.75} />
        </div>
        <p className="text-lg text-muted-foreground">This meeting link is not valid.</p>
        <Button asChild variant="outline">
          <Link href={routes.home} className="gap-2">
            <Home className="size-4" />
            Back to home
          </Link>
        </Button>
      </div>
    );
  }

  if (!call) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-6 px-4 text-center bg-gradient-to-b from-background to-muted/30">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/25 dark:text-sky-400">
          <Unplug className="size-8" strokeWidth={1.75} />
        </div>
        <div className="space-y-2 max-w-md">
          <p className="text-2xl font-semibold tracking-tight">Meeting unavailable</p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            This call may have ended or the link is wrong. Ask the host for a new link.
          </p>
        </div>
        <Button asChild variant="secondary" className="gap-2">
          <Link href={routes.home}>
            <Home className="size-4" />
            Back to home
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <StreamCall call={call}>
      <StreamTheme>
        {!isSetupComplete ? (
          <MeetingSetup onSetupComplete={() => setIsSetupComplete(true)} />
        ) : (
          <MeetingRoom streamCallId={streamCallId} />
        )}
      </StreamTheme>
    </StreamCall>
  );
}
export default MeetingPage;
