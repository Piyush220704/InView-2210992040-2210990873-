import { useEffect, useMemo, useState } from "react";
import { Call, useStreamVideoClient } from "@stream-io/video-react-sdk";

const useGetCallById = (id: string | string[] | undefined) => {
  const [call, setCall] = useState<Call>();
  const [isCallLoading, setIsCallLoading] = useState(true);

  const client = useStreamVideoClient();

  const callId = useMemo(() => {
    if (id === undefined || id === "") return undefined;
    return Array.isArray(id) ? id[0] : id;
  }, [id]);

  useEffect(() => {
    if (!client) {
      setIsCallLoading(false);
      return;
    }

    if (!callId) {
      setCall(undefined);
      setIsCallLoading(false);
      return;
    }

    let cancelled = false;

    const loadCall = async () => {
      setIsCallLoading(true);
      try {
        const { calls } = await client.queryCalls({
          filter_conditions: { id: callId },
        });

        if (!cancelled && calls.length > 0) {
          setCall(calls[0]);
        } else if (!cancelled) {
          setCall(undefined);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) setCall(undefined);
      } finally {
        if (!cancelled) setIsCallLoading(false);
      }
    };

    void loadCall();

    return () => {
      cancelled = true;
    };
  }, [client, callId]);

  return { call, isCallLoading };
};

export default useGetCallById;
