import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import useMeetingActions from "@/hooks/useMeetingActions";
import { Link2, Video } from "lucide-react";
import { cn } from "@/lib/utils";

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  isJoinMeeting: boolean;
}

function MeetingModal({ isOpen, onClose, title, isJoinMeeting }: MeetingModalProps) {
  const [meetingUrl, setMeetingUrl] = useState("");
  const { createInstantMeeting, joinMeeting } = useMeetingActions();

  const handleStart = () => {
    if (isJoinMeeting) {
      const meetingId = meetingUrl.split("/").pop();
      if (meetingId) joinMeeting(meetingId);
    } else {
      createInstantMeeting();
    }

    setMeetingUrl("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[440px] border-border/60">
        <DialogHeader className="space-y-3">
          <div
            className={cn(
              "flex size-11 items-center justify-center rounded-xl ring-1",
              isJoinMeeting
                ? "bg-violet-500/12 text-violet-700 ring-violet-500/25 dark:text-violet-400"
                : "bg-emerald-500/12 text-emerald-700 ring-emerald-500/25 dark:text-emerald-400"
            )}
          >
            {isJoinMeeting ? (
              <Link2 className="size-5" strokeWidth={2.25} />
            ) : (
              <Video className="size-5" strokeWidth={2.25} />
            )}
          </div>
          <DialogTitle className="text-xl">{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-1">
          {isJoinMeeting && (
            <Input
              placeholder="Paste meeting link or ID…"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              className="h-11"
            />
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleStart} disabled={isJoinMeeting && !meetingUrl.trim()} className="gap-2">
              {isJoinMeeting ? (
                <>
                  <Link2 className="size-4" />
                  Join
                </>
              ) : (
                <>
                  <Video className="size-4" />
                  Start
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default MeetingModal;
