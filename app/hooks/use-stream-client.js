"use client";

import { StreamVideoClient } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";
import { StreamChat } from "stream-chat";

export default function useStreamClients({ apiKey, user, token }) {
  const [videoClient, setVideoClient] = useState(null);
  const [chatClient, setChatClient] = useState(null);

  useEffect(() => {
    if (!user || !apiKey || !token) return;

    let cancelled = false;

    const initClients = async () => {
      try {
        const video = StreamVideoClient.getOrCreateInstance({
          apiKey,
          user,
          token,
        });

        const chat = StreamChat.getInstance(apiKey);

        if (!chat.userID) {
          await chat.connectUser(user, token);
        }

        if (!cancelled) {
          setVideoClient(video);
          setChatClient(chat);
        }
      } catch (error) {
        console.error("Client initialization error:", error);
      }
    };

    initClients();

    return () => {
      cancelled = true;
    };
  }, [apiKey, user?.id, token]);

  return { videoClient, chatClient };
}
