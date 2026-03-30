import { useEffect, useMemo, useRef } from "react";
import { env } from "../../../shared/config/env";
import type { PCMChunk } from "../../audio/pcm-factory";
import { usePCMRecorder } from "../../audio/use-pcm-recorder";

export interface SearchingProps {
  onResult: (status: {
    status: "processed";
    url: string | null;
    time: number;
  }) => void;
}
export const Searching = ({ onResult }: SearchingProps) => {
  const wsRef = useRef<WebSocket | null>(null);
  const workletUrl = useMemo(() => "/audio/pcm-recorder.worklet.js", []);

  const { prepare, start, stop, sampleRate, isPrepared } = usePCMRecorder({
    workletUrl,
    onChunk: (chunk: PCMChunk) => {
      wsRef.current?.send(chunk.pcm as Float32Array<ArrayBuffer>);
    },
    onError: (err) => {
      console.log("error:", err);
    },
  });

  const handleJoin = async () => {
    wsRef.current?.send(
      JSON.stringify({
        method: "songs.join",
        params: {
          samplerate: sampleRate,
        },
      }),
    );
    await start();
  };

  useEffect(() => {
    if (isPrepared) return;

    (async () => {
      await prepare();
    })();
  }, []);

  useEffect(() => {
    if (!isPrepared) {
      return;
    }
    wsRef.current = new WebSocket(env.websocketUrl);
    wsRef.current.binaryType = "arraybuffer";
    wsRef.current.onmessage = async (event) => {
      const data = JSON.parse(event.data);
      if (data.result && data.result.status == "processing") {
        await stop();
      }
      if (data.result && data.result.status == "processed") {
        stop();
        wsRef.current?.close(1000);
        onResult({
          status: data.result.status,
          url: data.result.url,
          time: data.result.time,
        });
      }
    };
    wsRef.current.onerror = async () => {
      stop();
    };
    wsRef.current.onopen = async () => {
      await handleJoin();
    };

    return () => {
      wsRef.current?.close();
    };
  }, [isPrepared]);

  return <>Searching</>;
};
