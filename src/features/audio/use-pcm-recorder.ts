import { useCallback, useEffect, useRef, useState } from "react";
import {
  createPCMRecorder,
  type PCMChunk,
  type PCMRecorder,
} from "./pcm-factory";

type UsePCMRecorderParams = {
  workletUrl: string;
  onChunk: (chunk: PCMChunk) => void;
  onError?: (error: unknown) => void;
  audioConstraints?: MediaTrackConstraints;
};

export function usePCMRecorder({
  workletUrl,
  onChunk,
  onError,
  audioConstraints,
}: UsePCMRecorderParams) {
  const recorderRef = useRef<PCMRecorder | null>(null);
  const onChunkRef = useRef(onChunk);
  const onErrorRef = useRef(onError);

  const [isPrepared, setIsPrepared] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [sampleRate, setSampleRate] = useState<number | null>(null);

  useEffect(() => {
    onChunkRef.current = onChunk;
  }, [onChunk]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const prepare = useCallback(async () => {
    if (recorderRef.current?.isRunning()) {
      return;
    }
    const recorder = await createPCMRecorder({
      workletUrl,
      audioConstraints,
      onChunk: (chunk) => {
        onChunkRef.current(chunk);
      },
      onError: (error) => {
        onErrorRef.current?.(error);
      },
    });

    recorderRef.current = recorder;
    await recorder.prepare();
    console.log("samplerat:", recorder.getSampleRate());
    setSampleRate(recorder.getSampleRate());
    setIsPrepared(true);
  }, [audioConstraints, workletUrl]);

  const start = useCallback(async () => {
    if (recorderRef.current?.isRunning()) {
      return;
    }

    await recorderRef.current?.start();

    setIsRecording(true);
  }, []);

  const stop = useCallback(() => {
    recorderRef.current?.stop();
    setIsRecording(false);
  }, []);

  useEffect(() => {
    return () => {
      recorderRef.current?.destroy();
      recorderRef.current = null;
    };
  }, []);

  return {
    prepare,
    start,
    stop,
    isRecording,
    sampleRate,
    isPrepared,
  };
}
