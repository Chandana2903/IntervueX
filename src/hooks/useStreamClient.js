import { useEffect, useState } from "react";
import { StreamChat } from "stream-chat";
import { disconnectStreamClient, initializeStreamClient } from "../lib/stream";
import { sessionApi } from "../api/sessions";

export default function useStreamClient(session, canJoin) {
  const [streamClient, setStreamClient] = useState(null);
  const [call, setCall] = useState(null);
  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [isInitializingCall, setIsInitializingCall] = useState(false);
  const [error, setError] = useState("");
  const interviewerId = session?.interviewer?._id || session?.interviewer?.clerkId || session?.interviewer?.id || "";
  const participantId = session?.participant?._id || session?.participant?.clerkId || session?.participant?.id || "";

  useEffect(() => {
    let videoCall = null;
    let chatInstance = null;
    let isMounted = true;

    async function init() {
      if (!session?.roomId || !canJoin) {
        return;
      }

      const apiKey = import.meta.env.VITE_STREAM_API_KEY;
      if (!apiKey) {
        setError("Stream is not configured yet.");
        return;
      }

      setIsInitializingCall(true);
      setError("");

      try {
        const { token, userId, userName, userImage } = await sessionApi.getStreamToken();
        const client = await initializeStreamClient(
          {
            id: userId,
            name: userName,
            image: userImage,
          },
          token
        );

        if (!isMounted) {
          return;
        }

        setStreamClient(client);

        videoCall = client.call("default", session.roomId);
        await videoCall.join({ create: true });
        const isInterviewer = interviewerId === userId;
        const isCandidate = participantId === userId;

        await Promise.allSettled([
          videoCall.microphone.enable(),
          videoCall.speaker?.enable?.() || Promise.resolve(),
        ]);

        if (isCandidate) {
          await videoCall.camera.enable();
        } else if (isInterviewer) {
          await videoCall.camera.disable();
        }

        if (isMounted) {
          setCall(videoCall);
        }

        chatInstance = StreamChat.getInstance(apiKey);
        await chatInstance.connectUser(
          {
            id: userId,
            name: userName,
            image: userImage,
          },
          token
        );

        const chatChannel = chatInstance.channel("messaging", session.roomId);
        await chatChannel.watch();

        if (isMounted) {
          setChatClient(chatInstance);
          setChannel(chatChannel);
        }
      } catch (streamError) {
        if (isMounted) {
          setError(streamError.message || "Unable to connect Stream.");
        }
      } finally {
        if (isMounted) {
          setIsInitializingCall(false);
        }
      }
    }

    init();

    return () => {
      isMounted = false;
      (async () => {
        try {
          if (videoCall) {
            await videoCall.leave();
          }
          if (chatInstance) {
            await chatInstance.disconnectUser();
          }
          await disconnectStreamClient();
        } catch {
          return null;
        }
      })();
    };
  }, [canJoin, interviewerId, participantId, session?.roomId]);

  return {
    streamClient,
    call,
    chatClient,
    channel,
    isInitializingCall,
    error,
  };
}
