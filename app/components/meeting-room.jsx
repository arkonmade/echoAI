import {
  CallControls,
  SpeakerLayout,
  StreamCall,
  useStreamVideoClient,
} from "@stream-io/video-react-sdk";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import TranscriptPanel from "./transcript";

const MeetingRoom = ({ callId, onLeave, userId }) => {
  const client = useStreamVideoClient();
  const [call, setCall] = useState(null);
  const [error, setError] = useState(null);

  const joinedRef = useRef(false);
  const leavingRef = useRef(false);

  const callType = "default";

  useEffect(() => {
    if (!client || joinedRef.current) return;
    joinedRef.current = true;

    const init = async () => {
      try {
        const myCall = client.call(callType, callId);

        await myCall.getOrCreate({
          data: {
            created_by_id: userId,
            members: [{ user_id: userId, role: "call_member" }],
          },
        });

        await myCall.join();
        await myCall.startClosedCaptions({ language: "en" });

        myCall.on("call.session_ended", () => {
          console.log("Session ended");
          toast.call("Session ended");
          onLeave?.();
        });

        setCall(myCall);
      } catch (error) {
        setError(err.message);
      }
    };

    init();

    return () => {
      if (call && !leavingRef.current) {
        leavingRef.current = true;
        call.startClosedCaptions().catch(() => {});
        call.leave().catch(() => {});
      }
    };
  }, [client, callId, userId]);

  if (error)
    return (
      <div className="flex items-center justify-center min-h-screen text-white">
        <p>
          Error: <span className="text-red-500">{error} </span>
        </p>
      </div>
    );

  if (!call)
    return (
      <div className="flex items-center justify-center min-h-screen text-white">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500"></div>
        <p className="text-lg mt-4">Loading meeting...</p>
      </div>
    );

  const handleLeaveClick = async () => {
    if (leavingRef.current) {
      onLeave?.();
      return;
    }

    leavingRef.current = true;
    try {
      if (call) {
        await call.startClosedCaptions().catch(() => {});
        await call.leave().catch(() => {});
      }
    } catch (err) {
      console.error("Error leaving call: ", err);
    } finally {
      onLeave?.();
    }
  };

  return (
    <>
      <StreamCall call={call}>
        <div className="min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 text-white container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6 h-screen">
            <div className="flex flex-col gap-4">
              {/* speaker layout */}
              <div className="flex-1 rounded-xl p-2 bg-gray-800 border border-gray-700 overflow-hidden shadown-2xl">
                <SpeakerLayout />
              </div>

              {/* call controls */}
              <div className="flex justify-center bg-gray-800 rounded-full px-6 py-1 border border-gray-700 shadow-xl w-fit mx-auto">
                <CallControls onLeave={handleLeaveClick} />
              </div>
            </div>
            {/* transcription */}
            <div className="flex-1 rounded-xl p-2 bg-gray-800 border border-gray-700 overflow-hidden shadown-2xl">
                <TranscriptPanel/>
            </div>
          </div>
        </div>
      </StreamCall>
    </>
  );
};

export default MeetingRoom;
