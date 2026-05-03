import {
  CallControls,
  CallingState,
  CallParticipantsList,
  PaginatedGridLayout,
  SpeakerLayout,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import { LayoutListIcon, Loader2, PhoneOff, UsersIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./ui/resizable";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { routes } from "@/lib/routes";
import { Button } from "./ui/button";
import EndCallButton from "./EndCallButton";
import CodeEditor from "./CodeEditor";

function MeetingRoom({ streamCallId }: { streamCallId: string }) {
  const router = useRouter();
  const [layout, setLayout] = useState<"grid" | "speaker">("speaker");
  const [showParticipants, setShowParticipants] = useState(false);
  const { useCallCallingState } = useCallStateHooks();

  const callingState = useCallCallingState();
  const hasJoinedRef = useRef(false);

  useEffect(() => {
    if (callingState === CallingState.JOINED) hasJoinedRef.current = true;
  }, [callingState]);

  const isCallTerminated =
    callingState === CallingState.LEFT ||
    (callingState === CallingState.IDLE && hasJoinedRef.current) ||
    callingState === CallingState.RECONNECTING_FAILED;

  if (isCallTerminated) {
    return (
      <div className="min-h-[calc(100vh-4rem-1px)] flex flex-col items-center justify-center gap-5 px-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/25 dark:text-rose-400">
          <PhoneOff className="size-8" strokeWidth={1.75} />
        </div>
        <div className="space-y-2">
          <p className="text-2xl font-semibold tracking-tight">Meeting ended</p>
          <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
            The host ended this call. You can return home whenever you are ready.
          </p>
        </div>
        <Link
          href={routes.home}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Back to home
        </Link>
      </div>
    );
  }

  if (callingState !== CallingState.JOINED) {
    return (
      <div className="min-h-[240px] flex flex-col items-center justify-center gap-3">
        <Loader2 className="size-8 animate-spin text-primary" strokeWidth={2} />
        <p className="text-sm text-muted-foreground">Connecting to the room…</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem-1px)] w-full min-w-0 overflow-hidden">
      <ResizablePanelGroup direction="horizontal" className="h-full min-h-0">
        <ResizablePanel defaultSize={35} minSize={25} maxSize={100} className="relative min-h-0 min-w-0">
          <div className="absolute inset-0">
            {layout === "grid" ? <PaginatedGridLayout /> : <SpeakerLayout />}

            {showParticipants && (
              <div className="absolute right-0 top-0 h-full w-[300px] bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <CallParticipantsList onClose={() => setShowParticipants(false)} />
              </div>
            )}
          </div>

          <div className="absolute bottom-4 left-0 right-0">
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-2 flex-wrap justify-center px-4">
                <CallControls onLeave={() => router.push(routes.home)} />

                <div className="flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon" className="size-10">
                        <LayoutListIcon className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => setLayout("grid")}>
                        Grid View
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLayout("speaker")}>
                        Speaker View
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10"
                    onClick={() => setShowParticipants(!showParticipants)}
                  >
                    <UsersIcon className="size-4" />
                  </Button>

                  <EndCallButton />
                </div>
              </div>
            </div>
          </div>
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel defaultSize={65} minSize={25} className="min-h-0 min-w-0">
          <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
            <CodeEditor streamCallId={streamCallId} />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
export default MeetingRoom;
