class PCMRecorderProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0];

    if (!input || !input[0]) {
      return true;
    }

    const channelData = input[0];

    const pcm = new Float32Array(channelData.length);
    pcm.set(channelData);

    this.port.postMessage({
      type: "pcm",
      pcm,
      sampleRate,
      frames: pcm.length,
    });

    return true;
  }
}

registerProcessor("pcm-recorder-processor", PCMRecorderProcessor);
