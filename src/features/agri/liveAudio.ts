const inputRate = 16_000;

export function encodeMicrophone(samples: Float32Array, rate: number) {
  const size = Math.floor(samples.length * inputRate / rate);
  const pcm = new DataView(new ArrayBuffer(size * 2));
  for (let i = 0; i < size; i++) {
    const start = Math.floor(i * rate / inputRate);
    const end = Math.max(start + 1, Math.floor((i + 1) * rate / inputRate));
    let sum = 0;
    for (let n = start; n < end; n++) sum += samples[n];
    const sample = Math.max(-1, Math.min(1, sum / (end - start)));
    pcm.setInt16(i * 2, sample * (sample < 0 ? 32768 : 32767), true);
  }
  return btoa(String.fromCharCode(...new Uint8Array(pcm.buffer)));
}

export function createVoiceMeter(context: AudioContext, onLevels: (mic: number, reply: number) => void) {
  const input = context.createAnalyser();
  const output = context.createAnalyser();
  output.connect(context.destination);
  const samples = new Float32Array(input.fftSize);
  let frame = 0;
  let lastUpdate = 0;
  let mic = 0;
  let reply = 0;

  function strength(node: AnalyserNode) {
    node.getFloatTimeDomainData(samples);
    let energy = 0;
    for (const sample of samples) energy += sample * sample;
    const rms = Math.sqrt(energy / samples.length);
    return Math.min(1, Math.max(0, (rms - .008) * 6));
  }

  function update(now: number) {
    if (now - lastUpdate >= 32) {
      lastUpdate = now;
      mic += (strength(input) - mic) * .45;
      reply += (strength(output) - reply) * .45;
      onLevels(mic, reply);
    }
    frame = requestAnimationFrame(update);
  }

  return {
    input, output,
    start() { frame = requestAnimationFrame(update); },
    stop() {
      cancelAnimationFrame(frame);
      input.disconnect();
      output.disconnect();
    },
  };
}

export function createPlayback(context: AudioContext, destination: AudioNode, onDrained: () => void) {
  const sources = new Set<AudioBufferSourceNode>();
  let nextTime = 0;
  return {
    play(data: string, mimeType: string) {
      const bytes = Uint8Array.from(atob(data), byte => byte.charCodeAt(0));
      const rate = Number(/rate=(\d+)/.exec(mimeType)?.[1] ?? 24_000);
      const size = Math.floor(bytes.length / 2);
      if (!size || rate < 8000 || rate > 96000) return false;
      const buffer = context.createBuffer(1, size, rate);
      const channel = buffer.getChannelData(0);
      const pcm = new DataView(bytes.buffer);
      for (let i = 0; i < size; i++) channel[i] = pcm.getInt16(2 * i, true) / 32768;
      const node = context.createBufferSource();
      node.buffer = buffer;
      node.connect(destination);
      sources.add(node);
      node.onended = () => {
        const wasPlaying = sources.delete(node);
        node.disconnect();
        if (wasPlaying && !sources.size) onDrained();
      };
      nextTime = Math.max(context.currentTime + 0.03, nextTime);
      node.start(nextTime);
      nextTime += buffer.duration;
      return true;
    },
    isPlaying: () => sources.size > 0,
    stop() {
      for (const node of sources) node.stop();
      sources.clear();
      nextTime = 0;
    },
  };
}
