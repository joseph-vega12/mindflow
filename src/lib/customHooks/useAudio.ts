import { useEffect, useRef, useState } from 'react';

type UseAudioReturn = [
  boolean,
  {
    audio: HTMLAudioElement | null;
    onToggleAudio: () => void;
    setSource: (url: string, play: boolean) => void;
    setVolume: (volume: number) => void;
    audioIsLoading: boolean;
    volume: number;
    duration: number;
  }
];

interface UseAudioOptions {
  /**
   * iOS (Safari and the iOS app's WebView) ignores `HTMLMediaElement.volume`: it always stays at 1, so a volume
   * slider does nothing there. With this on, on those devices the volume is applied through a Web Audio gain node
   * instead. The audio source must allow CORS (JW Player's CDN does).
   */
  webAudioVolumeFallback?: boolean;
}

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

// True where setting `audio.volume` has no effect (iOS).
const mediaVolumeIsReadOnly = (() => {
  try {
    const probe = new Audio();
    probe.volume = 0.5;
    return probe.volume !== 0.5;
  } catch {
    return false;
  }
})();

export const useAudio = (url?: string, options: UseAudioOptions = {}): UseAudioReturn => {
  const AudioContextClass =
    typeof window !== 'undefined' ? window.AudioContext ?? (window as WebkitWindow).webkitAudioContext : undefined;
  const useGainNode = !!options.webAudioVolumeFallback && mediaVolumeIsReadOnly && !!AudioContextClass;

  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  const createAudio = (source: string) => {
    const element = new Audio();
    // Needed for Web Audio to read a cross-origin stream (otherwise it outputs silence).
    if (useGainNode) element.crossOrigin = 'anonymous';
    element.src = source;
    return element;
  };

  // Creates the shared context + gain node once, and resumes it. iOS only lets a context start from a user tap,
  // so this is also called from `toggle` (the play button).
  const ensureAudioContext = () => {
    if (!useGainNode || !AudioContextClass) return null;

    if (!audioContextRef.current) {
      const context = new AudioContextClass();
      const gainNode = context.createGain();
      gainNode.connect(context.destination);
      audioContextRef.current = context;
      gainNodeRef.current = gainNode;
    }

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().catch(() => undefined);
    }

    return audioContextRef.current;
  };

  const [audio, setAudio] = useState<HTMLAudioElement | null>(() => (url ? createAudio(url) : null));
  const [audioIsLoading, setAudioIsLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState<number>(1);
  const [duration, setDuration] = useState<number>(0);

  const toggle = () => {
    ensureAudioContext();
    setPlaying(!playing);
  };

  // Handles audio play state
  useEffect(() => {
    if (audio) {
      playing ? audio.play() : audio.pause();
    }
  }, [playing, audio]);

  // Route each new audio element through the gain node (iOS only, see `webAudioVolumeFallback`).
  useEffect(() => {
    const context = ensureAudioContext();
    if (!audio || !context || !gainNodeRef.current) return undefined;

    const sourceNode = context.createMediaElementSource(audio);
    sourceNode.connect(gainNodeRef.current);

    return () => sourceNode.disconnect();
  }, [audio]);

  useEffect(() => {
    if (useGainNode && gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
      return;
    }

    if (audio) {
      audio.volume = volume;
    }
  }, [audio, volume]);

  const clearAudioListener = () => {
    if (audio) {
      audio.removeEventListener('canplay', () => {});
      audio.removeEventListener('ended', () => setPlaying(false));
    }
  };

  useEffect(() => {
    if (audio) {
      // When the audio can be played
      audio.addEventListener('canplay', () => setAudioIsLoading(false));
      audio.addEventListener('canplay', () => setAudioIsLoading(false));

      // @ts-ignore
      audio.addEventListener('timeupdate', (ev) => setDuration(Math.round(ev.target?.currentTime)));
    }

    return () => {
      clearAudioListener();
    };
  }, [audio]);

  const setSource = (newSource: string, play: boolean) => {
    setAudioIsLoading(true);
    setPlaying(false);
    clearAudioListener();

    if (audio) {
      audio.pause();
    }

    if (!newSource) return null;

    setAudio(createAudio(newSource));

    if (play) {
      setPlaying(true);
    }
  };

  return [
    playing,
    { audio, onToggleAudio: toggle, setSource, audioIsLoading, setVolume, volume, duration }
  ];
};
