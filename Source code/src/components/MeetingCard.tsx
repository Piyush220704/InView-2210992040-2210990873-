import useMeetingActions from "@/hooks/useMeetingActions";
import { Doc } from "../../convex/_generated/dataModel";
import { getMeetingStatus } from "@/lib/utils";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { CalendarIcon, Clock, Video } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

type Interview = Doc<"interviews">;

function MeetingCard({ interview }: { interview: Interview }) {
  const { joinMeeting } = useMeetingActions();

  const status = getMeetingStatus(interview);
  const formattedDate = format(new Date(interview.startTime), "EEEE, MMMM d · h:mm a");

  return (
    <Card className="border-border/60 shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="space-y-3 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground min-w-0">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-400">
              <CalendarIcon className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="leading-snug">{formattedDate}</span>
          </div>

          <Badge
            variant={status === "live" ? "outline" : status === "upcoming" ? "secondary" : "outline"}
            className={cn(
              "shrink-0",
              status === "live" &&
                "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 hover:bg-emerald-500/15 dark:text-emerald-300"
            )}
          >
            {status === "live" ? "Live" : status === "upcoming" ? "Upcoming" : "Done"}
          </Badge>
        </div>

        <CardTitle className="text-xl leading-tight">{interview.title}</CardTitle>

        {interview.description && (
          <CardDescription className="line-clamp-2">{interview.description}</CardDescription>
        )}
      </CardHeader>

      <CardContent className="pt-0">
        {status === "live" && (
          <Button className="w-full gap-2" onClick={() => joinMeeting(interview.streamCallId)}>
            <Video className="h-4 w-4" strokeWidth={2} />
            Join meeting
          </Button>
        )}

        {status === "upcoming" && (
          <Button variant="outline" className="w-full gap-2" disabled>
            <Clock className="h-4 w-4 opacity-70" strokeWidth={2} />
            Waiting to start
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default MeetingCard;
