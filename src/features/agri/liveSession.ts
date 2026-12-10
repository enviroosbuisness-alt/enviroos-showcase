import { createPlayback, createVoiceMeter, encodeMicrophone } from './liveAudio';
import microphoneUrl from './microphone.worklet.js?url';

type Turn = { question: string; answer: string };
type LiveEvent = {
  setupComplete?: object;
  goAway?: object;
  serverContent?: {
    inputTranscription?: { text?: string };
    outputTranscription?: { text?: string };
    modelTurn?: { parts?: { inlineData?: { data: string; mimeType: string } }[] };
    turnComplete?: boolean;
    interrupted?: boolean;
  };
};

type Options = {
  key: string;
  instruction: string;
  greeting?: string;
  signal: AbortSignal;
  onReady: () => void;
  onPhase: (phase: 'listening' | 'thinking' | 'speaking') => void;
  onLevels: (mic: number, reply: number) => void;
  onPartial: (turn: Turn) => void;
  onTurn: (turn: Turn) => void;
  onEnd: (reason: 'closed' | 'connection' | 'microphone') => void;
};

export async function startLiveSession(options: Options) {
  const { signal } = options;
  const context = new AudioContext();
  const meter = createVoiceMeter(context, options.onLevels);
  const playback = createPlayback(context, meter.output, () => options.onPhase('listening'));
  let stream: MediaStream | undefined;
  let socket: WebSocket | undefined;
  let capture: AudioWorkletNode | undefined;
  let timer: number | undefined;
  let ready = false;
  let ended = false;
  let transcript: Turn = { question: '', answer: '' };
  let greetingPending = Boolean(options.greeting);
  function finishTurn() {
    if (!greetingPending || transcript.question.trim()) options.onTurn(transcript);
    greetingPending = false;
    transcript = { question: '', answer: '' };
  }
  function close(reason: Parameters<Options['onEnd']>[0]) {
    if (ended) return;
    ended = true;
    signal.removeEventListener('abort', abort);
    window.clearTimeout(timer);
    capture?.disconnect();
    stream?.getTracks().forEach(track => track.stop());
    if (socket && socket.readyState < WebSocket.CLOSING) socket.close();
    playback.stop();
    meter.stop();
    void context.close().catch(() => {});
    options.onEnd(reason);
  }
  function abort() { close('closed'); }
  signal.addEventListener('abort', abort, { once: true });
  if (signal.aborted) { abort(); return; }
  timer = window.setTimeout(() => close('connection'), 20_000);
  try {
    const resume = context.resume();
    void resume.catch(() => {});
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    if (ended) { stream.getTracks().forEach(track => track.stop()); return; }
    await resume;
    await context.audioWorklet.addModule(microphoneUrl);
    if (ended) return;
    capture = new AudioWorkletNode(context, 'agri-microphone');
    context.createMediaStreamSource(stream).connect(meter.input).connect(capture);
    capture.connect(context.destination);
    meter.start();
  } catch {
    close('microphone');
    return;
  }

  try {
    const endpoint = new URL('wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent');
    endpoint.searchParams.set('key', options.key);
    socket = new WebSocket(endpoint);
    socket.binaryType = 'arraybuffer';
    const connection = socket;
    connection.onopen = () => connection.send(JSON.stringify({ setup: {
      model: 'models/' + (import.meta.env.VITE_GEMINI_LIVE_MODEL || 'gemini-3.1-flash-live-preview'),
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
      },
      systemInstruction: { parts: [{ text: options.instruction }] },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
    } }));
    connection.onerror = () => close('connection');
    connection.onclose = event => close(ready && event.code === 1000 ? 'closed' : 'connection');
    capture.port.onmessage = (event: MessageEvent<Float32Array>) => {
      if (!ready || connection.readyState !== WebSocket.OPEN || connection.bufferedAmount > 128_000) return;
      connection.send(JSON.stringify({ realtimeInput: { audio: {
        mimeType: 'audio/pcm;rate=16000', data: encodeMicrophone(event.data, context.sampleRate),
      } } }));
    };
    connection.onmessage = (event: MessageEvent<string | ArrayBuffer>) => {
      if (ended) return;
      try {
        const message: LiveEvent = JSON.parse(typeof event.data === 'string' ? event.data : new TextDecoder().decode(event.data));
        if (message.setupComplete && !ready) {
          ready = true;
          window.clearTimeout(timer);
          timer = window.setTimeout(() => close('closed'), 240_000);
          options.onReady();
          if (options.greeting) {
            options.onPhase('thinking');
            connection.send(JSON.stringify({ realtimeInput: { text: options.greeting } }));
          }
        }
        if (message.goAway) { close('closed'); return; }
        const content = message.serverContent;
        if (!content) return;
        if (content.interrupted) {
          playback.stop();
          options.onPhase('listening');
          if (transcript.answer.trim() || greetingPending) finishTurn();
          else transcript = { question: '', answer: '' };
        }
        transcript.question += content.inputTranscription?.text ?? '';
        transcript.answer += content.outputTranscription?.text ?? '';
        if (content.inputTranscription?.text && !transcript.answer) options.onPhase('thinking');
        for (const { inlineData } of content.modelTurn?.parts ?? []) {
          if (inlineData?.mimeType.startsWith('audio/pcm') && playback.play(inlineData.data, inlineData.mimeType)) options.onPhase('speaking');
        }
        options.onPartial({ ...transcript });
        if (content.turnComplete) {
          finishTurn();
          options.onPartial(transcript);
          if (!playback.isPlaying()) options.onPhase('listening');
        }
      } catch {
        close('connection');
      }
    };
  } catch {
    close('connection');
  }
}
