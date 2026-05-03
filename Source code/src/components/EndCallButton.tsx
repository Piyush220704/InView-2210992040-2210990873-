import { useCall, useCallStateHooks } from "@stream-io/video-react-sdk";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "../../convex/_generated/api";
import { routes } from "@/lib/routes";
import { Button } from "./ui/button";
import { PhoneOff } from "lucide-react";
import toast from "react-hot-toast";

function EndCallButton() {
  const call = useCall();
  const router = useRouter();
  const { useLocalParticipant } = useCallStateHooks();
  const localParticipant = useLocalParticipant();

  const updateInterviewStatus = useMutation(api.interviews.updateInterviewStatus);

  const interview = useQuery(
    api.interviews.getInterviewByStreamCallId,
    call?.id ? { streamCallId: call.id } : "skip"
  );

  if (!call || !interview) return null;

  const isCallCreator = localParticipant?.userId === call.state.createdBy?.id;

  if (!isCallCreator) return null;

  const handleEndMeeting = async () => {
    try {
      await call.endCall();

      await updateInterviewStatus({
        id: interview._id,
        status: "completed",
      });

      router.push(routes.home);
      toast.success("Meeting ended for everyone");
    } catch (error) {
      console.error(error);
      toast.error("Failed to end meeting");
    }
  };

  return (
    <Button variant="destructive" onClick={handleEndMeeting} className="gap-2">
      <PhoneOff className="size-4" strokeWidth={2} />
      End meeting
    </Button>
  );
}
export default EndCallButton;
