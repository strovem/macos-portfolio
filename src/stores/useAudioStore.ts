import { create } from 'zustand';
import { ORIGINAL_TRACKS, MusicTrack } from '@/data/music';
import {
  getSharedAudioContext,
  resumeSharedAudioContext,
  connectAudioElementToAnalyser,
  connectNodeToAnalyser,
  resetAudioBeatTracker,
} from '@/lib/audioAnalyser';
import { computeEffectiveStudioGain } from '@/lib/studioHelpers';

interface AudioStoreState {
  currentTrack: MusicTrack | null;
  isPlaying: boolean;
  isLooping: boolean;
  mutedTracks: Record<string, boolean>;
  soloTrackId: string | null;
  volume: number; // 0 to 1
  currentTime: number; // in seconds
  duration: number; // in seconds
  playTrack: (track: MusicTrack) => void;
  togglePlay: () => void;
  toggleLoop: () => void;
  toggleTrackMute: (trackId: string) => void;
  toggleTrackSolo: (trackId: string) => void;
  pause: () => void;
  seek: (seconds: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setVolume: (val: number) => void;
  setCurrentTime: (val: number) => void;
  setDuration: (val: number) => void;
}

// Shared Web Audio synth node references for procedural playback
let currentOscillators: OscillatorNode[] = [];
let masterGainNode: GainNode | null = null;
let currentHtmlAudio: HTMLAudioElement | null = null;
let proceduralTimer: NodeJS.Timeout | null = null;
let audioRequestSeq = 0;

function applyLiveOutputGain(effectiveGain: number) {
  const clamped = Math.max(0, Math.min(1, effectiveGain));
  if (currentHtmlAudio) {
    currentHtmlAudio.volume = clamped;
  }
  if (masterGainNode) {
    const ctx = getSharedAudioContext();
    if (ctx) {
      masterGainNode.gain.setValueAtTime(clamped * 0.15, ctx.currentTime);
    }
  }
}

function getEffectiveGainForState(state: Pick<AudioStoreState, 'volume' | 'currentTrack' | 'mutedTracks' | 'soloTrackId'>) {
  const activeId = state.currentTrack?.id || '';
  return computeEffectiveStudioGain(state.volume, activeId, state.mutedTracks, state.soloTrackId);
}

function stopCurrentSynthOnly() {
  if (proceduralTimer) {
    clearInterval(proceduralTimer);
    proceduralTimer = null;
  }
  currentOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // already stopped
    }
  });
  currentOscillators = [];
}

function stopAllAudio() {
  audioRequestSeq += 1;
  stopCurrentSynthOnly();
  if (currentHtmlAudio) {
    try {
      currentHtmlAudio.pause();
      currentHtmlAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentHtmlAudio = null;
  }
}

function playProceduralTrack(track: MusicTrack, effectiveGain: number) {
  if (typeof window === 'undefined') return;

  // Resume AudioContext synchronously inside user-gesture stack before routing MediaElementSource
  const ctx = resumeSharedAudioContext();

  // If track has an actual audio file source defined, try HTMLAudio first
  if (track.src) {
    try {
      stopAllAudio();
      const requestId = ++audioRequestSeq;
      const audio = new Audio();
      // Set crossOrigin BEFORE src so browser/CDN CORS matches MediaElementSource requirements
      audio.crossOrigin = 'anonymous';
      audio.preload = 'metadata';
      audio.src = encodeURI(track.src);
      audio.volume = Math.max(0, Math.min(1, effectiveGain));
      currentHtmlAudio = audio;
      connectAudioElementToAnalyser(audio);

      audio.onloadedmetadata = () => {
        if (requestId !== audioRequestSeq) return;
        useAudioStore.getState().setDuration(audio.duration || track.durationSeconds);
      };

      audio.ontimeupdate = () => {
        if (requestId !== audioRequestSeq) return;
        useAudioStore.getState().setCurrentTime(audio.currentTime);
      };

      audio.onended = () => {
        if (requestId !== audioRequestSeq) return;
        const store = useAudioStore.getState();
        if (store.isLooping) {
          audio.currentTime = 0;
          store.setCurrentTime(0);
          resetAudioBeatTracker(track.bpm);
          audio.play().catch(() => {});
        } else {
          store.nextTrack();
        }
      };

      audio.onerror = () => {
        if (requestId !== audioRequestSeq || !useAudioStore.getState().isPlaying) return;
        fallbackSynth(track, effectiveGain);
      };

      audio.play().then(() => {
        if (requestId !== audioRequestSeq || !useAudioStore.getState().isPlaying) {
          audio.pause();
          return;
        }
        if (ctx && ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
      }).catch(() => {
        if (requestId !== audioRequestSeq || !useAudioStore.getState().isPlaying) return;
        fallbackSynth(track, effectiveGain);
      });
      return;
    } catch {
      // Fallback
    }
  }

  fallbackSynth(track, effectiveGain);
}

function fallbackSynth(track: MusicTrack, effectiveGain: number) {
  try {
    const ctx = resumeSharedAudioContext();
    if (!ctx) return;

    stopCurrentSynthOnly();

    if (!masterGainNode || masterGainNode.context !== ctx) {
      masterGainNode = ctx.createGain();
      masterGainNode.connect(ctx.destination);
      connectNodeToAnalyser(masterGainNode);
    }
    masterGainNode.gain.setValueAtTime(Math.max(0, Math.min(1, effectiveGain)) * 0.15, ctx.currentTime);

    const freqs = track.synthFrequencies || [220, 261.63, 329.63, 392];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((idx - 1) * 4, ctx.currentTime);
      gain.gain.setValueAtTime(0.08 / freqs.length, ctx.currentTime);

      osc.connect(gain);
      gain.connect(masterGainNode!);

      osc.start();
      currentOscillators.push(osc);
    });

    if (proceduralTimer) clearInterval(proceduralTimer);
    proceduralTimer = setInterval(() => {
      const state = useAudioStore.getState();
      if (!state.isPlaying) return;
      if (state.currentTime >= state.duration) {
        if (state.isLooping) {
          state.setCurrentTime(0);
        } else {
          state.nextTrack();
        }
      } else {
        state.setCurrentTime(state.currentTime + 1);
      }
    }, 1000);
  } catch {
    // Audio synthesis fallback
  }
}

export const useAudioStore = create<AudioStoreState>((set, get) => ({
  currentTrack: ORIGINAL_TRACKS[0],
  isPlaying: false,
  isLooping: false,
  mutedTracks: {},
  soloTrackId: null,
  volume: 0.75,
  currentTime: 0,
  duration: ORIGINAL_TRACKS[0]?.durationSeconds || 180,

  playTrack: (track: MusicTrack) => {
    const state = get();
    resetAudioBeatTracker(track.bpm);
    const effectiveGain = computeEffectiveStudioGain(
      state.volume,
      track.id,
      state.mutedTracks,
      state.soloTrackId
    );
    set({
      currentTrack: track,
      isPlaying: true,
      currentTime: 0,
      duration: track.durationSeconds || 180,
    });
    playProceduralTrack(track, effectiveGain);
  },

  togglePlay: () => {
    const state = get();
    const { isPlaying, currentTrack } = state;
    if (isPlaying) {
      audioRequestSeq += 1;
      if (currentHtmlAudio) {
        currentHtmlAudio.pause();
      }
      stopCurrentSynthOnly();
      set({ isPlaying: false });
    } else {
      const trackToPlay = currentTrack || ORIGINAL_TRACKS[0];
      const effectiveGain = computeEffectiveStudioGain(
        state.volume,
        trackToPlay.id,
        state.mutedTracks,
        state.soloTrackId
      );
      if (currentHtmlAudio && currentTrack) {
        const requestId = ++audioRequestSeq;
        resumeSharedAudioContext();
        applyLiveOutputGain(effectiveGain);
        set({ isPlaying: true });
        currentHtmlAudio.play().then(() => {
          if (requestId !== audioRequestSeq || !useAudioStore.getState().isPlaying) {
            currentHtmlAudio?.pause();
          }
        }).catch(() => {
          if (requestId !== audioRequestSeq || !useAudioStore.getState().isPlaying) return;
          playProceduralTrack(trackToPlay, effectiveGain);
        });
      } else {
        set({ currentTrack: trackToPlay, isPlaying: true });
        playProceduralTrack(trackToPlay, effectiveGain);
      }
    }
  },

  toggleLoop: () => {
    set((state) => ({ isLooping: !state.isLooping }));
  },

  toggleTrackMute: (trackId: string) => {
    set((state) => {
      const nextMuted = { ...state.mutedTracks, [trackId]: !state.mutedTracks[trackId] };
      const effectiveGain = getEffectiveGainForState({
        ...state,
        mutedTracks: nextMuted,
      });
      applyLiveOutputGain(effectiveGain);
      return { mutedTracks: nextMuted };
    });
  },

  toggleTrackSolo: (trackId: string) => {
    set((state) => {
      const nextSolo = state.soloTrackId === trackId ? null : trackId;
      const effectiveGain = getEffectiveGainForState({
        ...state,
        soloTrackId: nextSolo,
      });
      applyLiveOutputGain(effectiveGain);
      return { soloTrackId: nextSolo };
    });
  },

  pause: () => {
    audioRequestSeq += 1;
    if (currentHtmlAudio) {
      currentHtmlAudio.pause();
    }
    stopCurrentSynthOnly();
    set({ isPlaying: false });
  },

  seek: (seconds: number) => {
    const { currentTrack } = get();
    const targetTime = Math.max(0, seconds);
    resetAudioBeatTracker(currentTrack?.bpm);
    set({ currentTime: targetTime });
    if (currentHtmlAudio) {
      currentHtmlAudio.currentTime = targetTime;
    }
  },

  nextTrack: () => {
    const { currentTrack, playTrack } = get();
    const currentIndex = ORIGINAL_TRACKS.findIndex((t) => t.id === currentTrack?.id);
    const nextIndex = (currentIndex + 1) % ORIGINAL_TRACKS.length;
    playTrack(ORIGINAL_TRACKS[nextIndex]);
  },

  prevTrack: () => {
    const { currentTrack, playTrack } = get();
    const currentIndex = ORIGINAL_TRACKS.findIndex((t) => t.id === currentTrack?.id);
    const prevIndex = (currentIndex - 1 + ORIGINAL_TRACKS.length) % ORIGINAL_TRACKS.length;
    playTrack(ORIGINAL_TRACKS[prevIndex]);
  },

  setVolume: (val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    const state = get();
    set({ volume: clamped });
    const effectiveGain = getEffectiveGainForState({ ...state, volume: clamped });
    applyLiveOutputGain(effectiveGain);
  },

  setCurrentTime: (val: number) => {
    set({ currentTime: val });
  },

  setDuration: (val: number) => {
    set({ duration: val });
  },
}));
