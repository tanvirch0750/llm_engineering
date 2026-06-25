"use client";

import { useEffect, useEffectEvent, useRef } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function VoicePlayer({
  audioBase64,
  audioMimeType,
  autoPlay,
}: {
  audioBase64?: string;
  audioMimeType?: string;
  autoPlay: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playLatestAudio = useEffectEvent(async () => {
    if (!audioRef.current || !autoPlay) {
      return;
    }

    try {
      await audioRef.current.play();
    } catch {
      // Browser autoplay restrictions are fine. Controls stay available.
    }
  });

  useEffect(() => {
    if (!audioBase64) {
      return;
    }

    void playLatestAudio();
  }, [audioBase64]);

  return (
    <Card className="border border-border bg-card/85">
      <CardHeader>
        <CardTitle className="text-2xl">Voice reply</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {audioBase64 && audioMimeType ? (
          <audio
            ref={audioRef}
            controls
            preload="metadata"
            className="w-full"
            src={`data:${audioMimeType};base64,${audioBase64}`}
          />
        ) : (
          <p className="text-sm leading-6 text-muted-foreground">
            Latest assistant reply audio will appear here.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
