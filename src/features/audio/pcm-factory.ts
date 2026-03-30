export type PCMChunk = {
  pcm: Float32Array;
  sampleRate: number;
  frames: number;
};

export type PCMRecorder = {
  prepare: () => Promise<void>;
  start: () => Promise<void>;
  stop: () => void;
  destroy: () => void;
  isRunning: () => boolean;
  isPrepared: () => boolean;
  getSampleRate: () => number | null;
};

type CreatePCMRecorderParams = {
  workletUrl: string;
  onChunk: (chunk: PCMChunk) => void;
  onError?: (error: unknown) => void;
  audioConstraints?: MediaTrackConstraints;
};

export async function createPCMRecorder({
  workletUrl,
  onChunk,
  onError,
  audioConstraints,
}: CreatePCMRecorderParams): Promise<PCMRecorder> {
  let audioContext: AudioContext | null = null;
  let mediaStream: MediaStream | null = null;
  let sourceNode: MediaStreamAudioSourceNode | null = null;
  let workletNode: AudioWorkletNode | null = null;
  let running = false;
  let destroyed = false;
  let prepared = false;

  const cleanupGraph = () => {
    try {
      workletNode?.disconnect();
    } catch {
      //
    }

    try {
      sourceNode?.disconnect();
    } catch {
      //
    }

    workletNode = null;
    sourceNode = null;
  };

  const stopTracks = () => {
    if (mediaStream) {
      for (const track of mediaStream.getTracks()) {
        track.stop();
      }
      mediaStream = null;
    }
  };

  const prepare = async () => {
    if (destroyed) {
      throw new Error("Recorder has been destroyed");
    }

    if (running) {
      return;
    }
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          ...audioConstraints,
        },
      });

      audioContext = new AudioContext();

      await audioContext.audioWorklet.addModule(workletUrl);
      console.log("inside pcm factory", audioContext.sampleRate);

      sourceNode = audioContext.createMediaStreamSource(mediaStream);
      workletNode = new AudioWorkletNode(
        audioContext,
        "pcm-recorder-processor",
      );
      prepared = true;
    } catch (error: unknown) {
      onError?.(error);
      throw error;
    }
  };
  const start = async () => {
    if (destroyed) {
      throw new Error("Recorder has been destroyed");
    }

    if (running) {
      return;
    }

    try {
      if (!audioContext) {
        throw new Error("Audio context not found");
      }
      if (!workletNode) {
        throw new Error("Worklet node not found");
      }
      if (!sourceNode) {
        throw new Error("Source node not found");
      }
      workletNode.port.onmessage = (event: MessageEvent) => {
        if (!running) {
          return;
        }
        const data = event.data;

        if (data?.type === "pcm") {
          onChunk({
            pcm: data.pcm as Float32Array,
            sampleRate: data.sampleRate as number,
            frames: data.frames as number,
          });
        }
      };

      sourceNode.connect(workletNode);
      if (audioContext.state !== "running") {
        await audioContext.resume();
      }

      running = true;
    } catch (error) {
      cleanupGraph();
      stopTracks();

      if (audioContext) {
        try {
          await audioContext.close();
        } catch {
          //
        }
        audioContext = null;
      }

      onError?.(error);
      throw error;
    }
  };

  const stop = () => {
    if (!running) {
      return;
    }

    if (workletNode) {
      workletNode.port.onmessage = null;
    }
    running = false;

    cleanupGraph();
    stopTracks();

    if (audioContext) {
      const ctx = audioContext;
      audioContext = null;
      void ctx.close();
    }
  };

  const destroy = () => {
    if (destroyed) {
      return;
    }

    stop();
    destroyed = true;
  };

  return {
    prepare,
    start,
    stop,
    destroy,
    isPrepared: () => prepared,
    isRunning: () => running,
    getSampleRate: () => audioContext?.sampleRate ?? null,
  };
}
