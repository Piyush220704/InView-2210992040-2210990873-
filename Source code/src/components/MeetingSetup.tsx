import { DeviceSettings, useCall, VideoPreview } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";
import { Card } from "./ui/card";
import { CameraIcon, LogIn, MicIcon, SettingsIcon, Video } from "lucide-react";
import { Switch } from "./ui/switch";
import { Button } from "./ui/button";

function MeetingSetup({ onSetupComplete }: { onSetupComplete: () => void }) {
  const [isCameraDisabled, setIsCameraDisabled] = useState(true);
  const [isMicDisabled, setIsMicDisabled] = useState(false);

  const call = useCall();

  if (!call) return null;

  useEffect(() => {
    if (isCameraDisabled) call.camera.disable();
    else call.camera.enable();
  }, [isCameraDisabled, call.camera]);

  useEffect(() => {
    if (isMicDisabled) call.microphone.disable();
    else call.microphone.enable();
  }, [isMicDisabled, call.microphone]);

  const handleJoin = async () => {
    await call.join();
    onSetupComplete();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-background to-muted/20">
      <div className="w-full max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="md:col-span-1 p-6 flex flex-col border-border/60 shadow-md">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/25 dark:text-emerald-400">
                <Video className="size-5" strokeWidth={2.25} />
              </span>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">Camera preview</h1>
                <p className="text-sm text-muted-foreground mt-0.5">Check framing and lighting</p>
              </div>
            </div>

            <div className="mt-4 flex-1 min-h-[400px] rounded-xl overflow-hidden bg-muted/50 border border-border/60 relative shadow-inner">
              <div className="absolute inset-0">
                <VideoPreview className="h-full w-full" />
              </div>
            </div>
          </Card>

          <Card className="md:col-span-1 p-6 border-border/60 shadow-md">
            <div className="h-full flex flex-col">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-700 ring-1 ring-violet-500/20 dark:text-violet-400">
                  <SettingsIcon className="size-5" strokeWidth={2} />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold tracking-tight">Devices</h2>
                  <p className="text-muted-foreground break-all font-mono text-xs mt-1">
                    {call.id}
                  </p>
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-between">
                <div className="space-y-5 mt-8">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-11 w-11 shrink-0 rounded-xl bg-emerald-500/10 flex items-center justify-center ring-1 ring-emerald-500/20">
                        <CameraIcon className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium">Camera</p>
                        <p className="text-sm text-muted-foreground">
                          {isCameraDisabled ? "Off" : "On"}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={!isCameraDisabled}
                      onCheckedChange={(checked) => setIsCameraDisabled(!checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-11 w-11 shrink-0 rounded-xl bg-sky-500/10 flex items-center justify-center ring-1 ring-sky-500/20">
                        <MicIcon className="h-5 w-5 text-sky-700 dark:text-sky-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium">Microphone</p>
                        <p className="text-sm text-muted-foreground">
                          {isMicDisabled ? "Off" : "On"}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={!isMicDisabled}
                      onCheckedChange={(checked) => setIsMicDisabled(!checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-11 w-11 shrink-0 rounded-xl bg-violet-500/10 flex items-center justify-center ring-1 ring-violet-500/20">
                        <SettingsIcon className="h-5 w-5 text-violet-700 dark:text-violet-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium">Advanced</p>
                        <p className="text-sm text-muted-foreground">Inputs and outputs</p>
                      </div>
                    </div>
                    <DeviceSettings />
                  </div>
                </div>

                <div className="space-y-3 mt-8">
                  <Button className="w-full gap-2 h-12 text-base shadow-sm" size="lg" onClick={handleJoin}>
                    <LogIn className="size-5" strokeWidth={2.25} />
                    Join meeting
                  </Button>
                  <p className="text-xs text-center text-muted-foreground leading-relaxed">
                    When you join, others in the call will see and hear you based on these settings.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default MeetingSetup;
