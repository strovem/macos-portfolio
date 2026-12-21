'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Sliders,
  AudioWaveform,
  Disc3,
  Layers,
  ExternalLink,
  Clock,
  Music,
  Radio,
  ChevronLeft,
  ChevronRight,
  Share2,
} from 'lucide-react';
import { ORIGINAL_TRACKS, MusicTrack } from '@/data/music';
import { getPortfolioCopy } from '@/data/portfolioCopy';
import { useAudioStore } from '@/stores/useAudioStore';
import { useWindowStore } from '@/stores/useWindowStore';
import { useDragStore } from '@/stores/useDragStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { copyPortfolioDeepLink } from '@/hooks/useUrlDeepLink';
import { StudioBeatPad } from './StudioBeatPad';
import { getFrequencyBars, getAudioMetrics } from '@/lib/audioAnalyser';
import { formatBarsBeats } from '@/lib/studioHelpers';

function StudioSpectrumCanvas({ isPlaying, volume }: { isPlaying: boolean; volume: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number | null = null;

    const drawFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const width = rect.width;
      const height = rect.height;
      if (width <= 0 || height <= 0) return;

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Subtle background grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let y = height * 0.25; y < height; y += height * 0.25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const barCount = 40;
      const bars = getFrequencyBars(barCount, isPlaying);
      const gap = 2;
      const barWidth = Math.max(2, (width - (barCount - 1) * gap) / barCount);

      const grad = ctx.createLinearGradient(0, height, 0, 0);
      grad.addColorStop(0, '#10b981');
      grad.addColorStop(0.5, '#06b6d4');
      grad.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = grad;

      const peakPoints: { x: number; y: number }[] = [];

      for (let i = 0; i < barCount; i++) {
        const val = bars[i] || 0;
        const normalized = isPlaying ? Math.max(0.04, Math.min(1, val * (volume || 1))) : 0.03;
        const barHeight = normalized * (height - 6);
        const x = i * (barWidth + gap);
        const y = height - barHeight;

        const r = Math.min(2, barWidth / 2);
        ctx.beginPath();
        ctx.moveTo(x, height);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.lineTo(x + barWidth - r, y);
        ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
        ctx.lineTo(x + barWidth, height);
        ctx.closePath();
        ctx.fill();

        peakPoints.push({ x: x + barWidth / 2, y });
      }

      if (peakPoints.length > 1 && isPlaying) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = 'rgba(56, 189, 248, 0.9)';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(peakPoints[0].x, peakPoints[0].y);
        for (let i = 1; i < peakPoints.length; i++) {
          const xc = (peakPoints[i - 1].x + peakPoints[i].x) / 2;
          const yc = (peakPoints[i - 1].y + peakPoints[i].y) / 2;
          ctx.quadraticCurveTo(peakPoints[i - 1].x, peakPoints[i - 1].y, xc, yc);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    };

    // Draw one resting frame and stop rAF loop when paused to save CPU/battery
    if (!isPlaying) {
      drawFrame();
      return;
    }

    const render = () => {
      if (!document.hidden) {
        drawFrame();
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, [isPlaying, volume]);

  return (
    <div className="h-[72px] bg-[#0E0E14] rounded-lg p-2 border border-white/5 relative overflow-hidden flex items-center justify-center">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}

export function StudioApp() {
  const currentTrack = useAudioStore((s) => s.currentTrack);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const isLooping = useAudioStore((s) => s.isLooping);
  const mutedTracks = useAudioStore((s) => s.mutedTracks);
  const soloTrackId = useAudioStore((s) => s.soloTrackId);
  const volume = useAudioStore((s) => s.volume);
  const currentTime = useAudioStore((s) => s.currentTime);
  const duration = useAudioStore((s) => s.duration);
  const playTrack = useAudioStore((s) => s.playTrack);
  const togglePlay = useAudioStore((s) => s.togglePlay);
  const toggleLoop = useAudioStore((s) => s.toggleLoop);
  const toggleTrackMute = useAudioStore((s) => s.toggleTrackMute);
  const toggleTrackSolo = useAudioStore((s) => s.toggleTrackSolo);
  const pause = useAudioStore((s) => s.pause);
  const seek = useAudioStore((s) => s.seek);
  const nextTrack = useAudioStore((s) => s.nextTrack);
  const prevTrack = useAudioStore((s) => s.prevTrack);
  const setVolume = useAudioStore((s) => s.setVolume);

  const openFinderToSection = useWindowStore((state) => state.openFinderToSection);
  const language = useSettingsStore((state) => state.language);
  const isTr = language === 'tr';
  const copy = getPortfolioCopy(language);

  const [activeTab, setActiveTab] = useState<'arrangement' | 'beatpad'>('arrangement');
  const [mobileTab, setMobileTab] = useState<'tracks' | 'waveform'>('tracks');

  // Animated Audio Level Meter Refs (Zero React re-renders during playback)
  const leftMeterRef = useRef<HTMLDivElement | null>(null);
  const rightMeterRef = useRef<HTMLDivElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Active track
  const activeTrack = currentTrack || ORIGINAL_TRACKS[0];

  // Real-time Level Meter Animation via direct DOM mutation & Web Audio metrics
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!isPlaying) {
      if (leftMeterRef.current) leftMeterRef.current.style.width = '0%';
      if (rightMeterRef.current) rightMeterRef.current.style.width = '0%';
      return;
    }

    if (reducedMotion) {
      const pct = Math.round(volume * 45);
      if (leftMeterRef.current) leftMeterRef.current.style.width = `${pct}%`;
      if (rightMeterRef.current) rightMeterRef.current.style.width = `${pct}%`;
      return;
    }

    let phase = 0;
    const updateMeters = () => {
      if (!document.hidden) {
        phase += 0.2;
        const metrics = getAudioMetrics(true);
        const energy = metrics.energy > 0.02 ? metrics.energy : Math.sin(phase) * 0.2 + 0.55;
        const left = Math.max(6, Math.min(98, Math.round((energy + (Math.sin(phase * 1.7) * 0.08)) * Math.max(0.25, volume) * 100)));
        const right = Math.max(6, Math.min(98, Math.round((energy + (Math.cos(phase * 1.9) * 0.08)) * Math.max(0.25, volume) * 100)));
        if (leftMeterRef.current) leftMeterRef.current.style.width = `${left}%`;
        if (rightMeterRef.current) rightMeterRef.current.style.width = `${right}%`;
      }
      animFrameRef.current = requestAnimationFrame(updateMeters);
    };

    animFrameRef.current = requestAnimationFrame(updateMeters);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, volume]);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = Math.floor(secs % 60);
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  // Logic Pro style bars and beats readout synchronized to real track BPM
  const barsBeats = useMemo(
    () => formatBarsBeats(currentTime, activeTrack.bpm),
    [currentTime, activeTrack.bpm]
  );

  const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    const targetSeconds = percentage * (duration || activeTrack.durationSeconds || 180);
    seek(targetSeconds);
  };

  const handleTrackSelect = (track: MusicTrack) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(track);
    }
    setMobileTab('waveform');
  };

  const toggleMute = (trackId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleTrackMute(trackId);
  };

  const toggleSolo = (trackId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleTrackSolo(trackId);
  };

  const isDragging = useDragStore((state) => state.isDragging);
  const dragItem = useDragStore((state) => state.dragItem);
  const hoverTarget = useDragStore((state) => state.hoverTarget);
  const isStudioDropActive = isDragging && dragItem?.type === 'music-track';

  return (
    <div
      data-drop-zone="studio"
      className="relative flex flex-col h-full w-full bg-[#141419] text-neutral-200 select-none overflow-hidden font-sans"
    >
      {/* Interactive Drag & Drop Active Overlay */}
      {isStudioDropActive && (
        <div
          className={`absolute inset-0 z-50 backdrop-blur-md flex flex-col items-center justify-center pointer-events-none transition-all duration-200 ${
            hoverTarget === 'studio'
              ? 'bg-indigo-950/70 border-4 border-indigo-400/80 shadow-[inset_0_0_50px_rgba(99,102,241,0.5)]'
              : 'bg-black/60 border-2 border-dashed border-indigo-400/50'
          }`}
        >
          <div className="liquid-glass p-6 rounded-2xl flex flex-col items-center text-center gap-3 border border-indigo-400/40 shadow-2xl max-w-sm">
            <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(99,102,241,0.8)] animate-pulse">
              <AudioWaveform className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {hoverTarget === 'studio' ? 'Parçayı Çalmak İçin Bırak' : 'Studio\'ya Sürükle'}
              </h3>
              <p className="text-xs text-indigo-200 mt-1">
                &ldquo;{dragItem.title}&rdquo; parçasını doğrudan Studio DAW&apos;a yükleyip dinle
              </p>
            </div>
          </div>
        </div>
      )}
      {/* 1. TOP TRANSPORT BAR (Logic Pro / Ableton style header) */}
      <header className="h-14 bg-[#1C1C24] border-b border-white/10 px-3 sm:px-4 flex items-center justify-between shrink-0 shadow-md gap-2 overflow-x-auto no-scrollbar">
        {/* Left: Branding & Status */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-800 flex items-center justify-center shadow-[0_0_12px_rgba(147,51,234,0.4)] border border-violet-400/30">
            <AudioWaveform className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold tracking-wide text-white flex items-center gap-1.5">
              <span>Studio</span>
              <span className="px-1.5 py-0.2 rounded bg-violet-500/20 text-violet-300 text-[9px] font-mono border border-violet-500/30">
                PRO 12
              </span>
            </span>
            <span className="hidden sm:inline text-[10px] text-neutral-400">Audio Lab</span>
          </div>
        </div>

        {/* Center: Main Transport Controls & LCD Readout */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Playback Buttons */}
          <div className="flex items-center gap-1 bg-[#121217] p-1 rounded-lg border border-white/10">
            <button
              type="button"
              onClick={prevTrack}
              title="Previous Track"
              className="p-1.5 rounded hover:bg-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              className={`p-1.5 px-2.5 sm:px-3 rounded font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                isPlaying
                  ? 'bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span className="text-xs font-mono">{isPlaying ? 'PAUSE' : 'PLAY'}</span>
            </button>

            <button
              type="button"
              onClick={pause}
              title="Stop"
              className="hidden sm:flex p-1.5 rounded hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>

            <button
              type="button"
              onClick={nextTrack}
              title="Next Track"
              className="p-1.5 rounded hover:bg-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleLoop}
              title={
                isLooping
                  ? isTr
                    ? 'Tek Parça Döngü: AÇIK'
                    : 'Track Loop: ON'
                  : isTr
                  ? 'Tek Parça Döngü: KAPALI'
                  : 'Track Loop: OFF'
              }
              className={`p-1.5 rounded transition-colors cursor-pointer ${
                isLooping ? 'text-amber-400 bg-amber-400/10' : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Logic Pro LCD Display */}
          <div className="bg-[#0B0D11] border border-emerald-500/30 rounded-lg px-2.5 sm:px-3 py-1 flex items-center gap-2 sm:gap-4 text-emerald-400 font-mono shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
            {/* Bars & Beats */}
            <div className="hidden md:flex flex-col items-center">
              <span className="text-[8px] text-emerald-600 font-sans uppercase tracking-wider">Bars / Beats</span>
              <span className="text-xs font-bold tracking-wider">{barsBeats}</span>
            </div>

            <div className="hidden md:block h-6 w-[1px] bg-emerald-900/60" />

            {/* Timecode */}
            <div className="flex flex-col items-center">
              <span className="text-[8px] text-emerald-600 font-sans uppercase tracking-wider">Time</span>
              <span className="text-[11px] sm:text-xs font-bold tracking-wider tabular-nums">
                {formatTime(currentTime)} / {formatTime(duration || activeTrack.durationSeconds || 180)}
              </span>
            </div>

            <div className="h-6 w-[1px] bg-emerald-900/60" />

            {/* Tempo & Key */}
            <div className="flex flex-col items-center">
              <span className="text-[8px] text-emerald-600 font-sans uppercase tracking-wider">BPM</span>
              <span className="text-[11px] sm:text-xs font-bold text-amber-300">{activeTrack.bpm}</span>
            </div>
          </div>
        </div>

        {/* Right: Master Volume, Share & Stereo Peak Meters (Accessible on mobile & desktop) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Master Stereo Level Meter */}
          <div className="hidden md:flex flex-col gap-0.5 bg-black/60 p-1.5 rounded-md border border-white/10">
            <div className="flex items-center gap-1 text-[8px] font-mono text-neutral-400 leading-none">
              <span className="w-2.5">L</span>
              <div className="w-16 h-1.5 bg-neutral-900 rounded-xs overflow-hidden flex">
                <div
                  ref={leftMeterRef}
                  className="h-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-red-500 transition-[width] duration-75"
                  style={{ width: '0%' }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1 text-[8px] font-mono text-neutral-400 leading-none">
              <span className="w-2.5">R</span>
              <div className="w-16 h-1.5 bg-neutral-900 rounded-xs overflow-hidden flex">
                <div
                  ref={rightMeterRef}
                  className="h-full bg-gradient-to-r from-emerald-500 via-yellow-400 to-red-500 transition-[width] duration-75"
                  style={{ width: '0%' }}
                />
              </div>
            </div>
          </div>

          {/* Master Fader */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setVolume(volume > 0 ? 0 : 0.8)}
              aria-label={volume === 0 ? (isTr ? 'Sesi aç' : 'Unmute') : (isTr ? 'Sessize al' : 'Mute')}
              className="text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              {volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              aria-label={isTr ? 'Ana ses seviyesi' : 'Master volume'}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-14 sm:w-20 accent-emerald-500 h-1 bg-neutral-800 rounded-lg cursor-pointer"
            />
            <span className="hidden sm:inline text-[10px] font-mono tabular-nums w-7 text-right text-neutral-400">
              {Math.round(volume * 100)}%
            </span>
          </div>

          {/* Share / Copy Studio Deep Link */}
          <button
            type="button"
            onClick={() => copyPortfolioDeepLink('studio')}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-300 transition-all cursor-pointer shadow-2xs"
            title={isTr ? 'Studio Bağlantısını Kopyala (Deep Link)' : 'Copy Studio Link (Deep Link)'}
          >
            <Share2 className="w-3.5 h-3.5 text-violet-400" />
            <span className="hidden md:inline text-[11px]">{isTr ? 'Paylaş' : 'Share'}</span>
          </button>
        </div>
      </header>

      {/* 2. SUB-NAVIGATION TABS */}
      <div className="h-9 bg-[#17171F] border-b border-white/5 px-3 sm:px-4 flex items-center justify-between text-xs shrink-0 overflow-x-auto no-scrollbar gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('arrangement')}
            className={`px-2.5 sm:px-3 py-1 rounded font-medium transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'arrangement'
                ? 'bg-white/15 text-white shadow-xs'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-violet-400" />
            <span>{isTr ? 'Aranjman & Dalga Formu' : 'Arrangement & Waveforms'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('beatpad')}
            className={`px-2.5 sm:px-3 py-1 rounded font-medium transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'beatpad'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[0_0_12px_rgba(139,92,246,0.6)] font-bold'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-pink-400" />
            <span>🥁 {isTr ? 'Beat Pad & Örnekleyici' : 'Beat Pad & Sampler'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => openFinderToSection('music')}
          className="hidden sm:flex items-center gap-1 text-[11px] text-neutral-400 hover:text-violet-300 transition-colors cursor-pointer shrink-0"
        >
          <span>{isTr ? 'Finder’da Aç ↗' : 'View in Finder ↗'}</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* 3. MAIN WORKSPACE (Arrangement or Beat Pad) */}
      {activeTab === 'beatpad' ? (
        <div className="flex-1 flex overflow-hidden">
          <StudioBeatPad />
        </div>
      ) : (
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
          {/* Mobile subview toggle pills for Arrangement tab */}
          {activeTab === 'arrangement' && (
            <div className="flex md:hidden p-2 bg-[#14141C] border-b border-white/10 shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setMobileTab('tracks')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                  mobileTab === 'tracks' ? 'bg-violet-600 text-white shadow-md' : 'bg-white/5 text-neutral-400'
                }`}
              >
                {isTr ? `Parçalar (${ORIGINAL_TRACKS.length})` : `Track List (${ORIGINAL_TRACKS.length})`}
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('waveform')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold transition-all ${
                  mobileTab === 'waveform' ? 'bg-violet-600 text-white shadow-md' : 'bg-white/5 text-neutral-400'
                }`}
              >
                {isTr ? 'Dalga Formu & EQ' : 'Waveform & EQ'}
              </button>
            </div>
          )}

          {/* Left: Tracklist (with Mute/Solo and Details) */}
          <div
            className={`${
              activeTab === 'arrangement' && mobileTab === 'waveform' ? 'hidden md:flex' : 'flex'
            } w-full md:w-72 lg:w-80 bg-[#17171F] border-r border-white/10 flex-col shrink-0 overflow-hidden`}
          >
            <div className="p-2.5 px-3 bg-[#13131A] border-b border-white/5 flex items-center justify-between text-[11px] text-neutral-400 font-mono">
              <span>{copy.music.title.toUpperCase()} ({ORIGINAL_TRACKS.length})</span>
              <span>M / S / VOL</span>
            </div>

            <div className="md:hidden p-3 bg-[#15151E] border-b border-white/10 flex flex-col gap-2">
              <p className="text-[11px] text-neutral-300 leading-relaxed">{copy.music.body}</p>
              <button
                type="button"
                onClick={() => {
                  if (!isPlaying) {
                    playTrack(activeTrack);
                  }
                  setMobileTab('waveform');
                }}
                className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{copy.music.cta}</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-2 space-y-1.5">
            {ORIGINAL_TRACKS.map((track, idx) => {
              const isSelected = activeTrack.id === track.id;
              const isTrackPlaying = isSelected && isPlaying;
              const isMuted = !!mutedTracks[track.id];
              const isSolo = soloTrackId === track.id;

              return (
                <div
                  key={track.id}
                  onClick={() => handleTrackSelect(track)}
                  className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-violet-950/40 border-violet-500/50 shadow-sm'
                      : 'bg-[#1D1D27]/80 hover:bg-[#232330] border-white/5'
                  }`}
                >
                  {/* Left: Track Indicator and Info */}
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <span className="font-mono text-[10px] text-neutral-500 w-3">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    {/* Mini Cover Art / Status */}
                    <div
                      className={`w-7 h-7 rounded-md bg-gradient-to-br ${track.coverGradient} flex items-center justify-center shrink-0 shadow-xs relative`}
                    >
                      {isTrackPlaying ? (
                        <div className="flex items-end gap-0.5 h-3">
                          <span className="w-0.5 h-2.5 bg-white rounded-full animate-bounce" style={{ animationDuration: '0.4s' }} />
                          <span className="w-0.5 h-3 bg-white rounded-full animate-bounce" style={{ animationDuration: '0.6s' }} />
                          <span className="w-0.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDuration: '0.5s' }} />
                        </div>
                      ) : (
                        <Music className="w-3.5 h-3.5 text-white/80" />
                      )}
                    </div>

                    <div className="flex flex-col min-w-0">
                      <span className={`text-xs font-semibold truncate ${isSelected ? 'text-white' : 'text-neutral-300'}`}>
                        {track.title}
                      </span>
                      <div className="flex items-center gap-1.5 text-[10px] text-neutral-400">
                        <span className="text-amber-400/90 font-mono">{track.bpm} BPM</span>
                        <span>•</span>
                        <span>{track.genre.split('/')[0]}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Solo / Mute Buttons */}
                  <div className="flex items-center gap-1 shrink-0 ml-1">
                    <button
                      type="button"
                      onClick={(e) => toggleMute(track.id, e)}
                      title="Mute Track"
                      className={`w-5 h-5 rounded text-[9px] font-bold font-mono transition-colors cursor-pointer flex items-center justify-center ${
                        isMuted ? 'bg-red-500 text-white shadow-xs' : 'bg-black/30 text-neutral-400 hover:text-white'
                      }`}
                    >
                      M
                    </button>
                    <button
                      type="button"
                      onClick={(e) => toggleSolo(track.id, e)}
                      title="Solo Track"
                      className={`w-5 h-5 rounded text-[9px] font-bold font-mono transition-colors cursor-pointer flex items-center justify-center ${
                        isSolo ? 'bg-amber-400 text-black shadow-xs font-extrabold' : 'bg-black/30 text-neutral-400 hover:text-white'
                      }`}
                    >
                      S
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center/Right: Interactive Waveform & Production Inspector */}
        <div
          className={`${
            activeTab === 'arrangement' && mobileTab === 'tracks' ? 'hidden md:flex' : 'flex'
          } flex-1 flex-col bg-[#121217] overflow-y-auto no-scrollbar`}
        >
            <div className="p-3 sm:p-4 flex flex-col gap-3 sm:gap-4">
              {/* Mobile Back Button to Tracklist */}
              <div className="flex md:hidden items-center justify-between pb-1 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setMobileTab('tracks')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-xs text-white font-medium hover:bg-white/15 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>‹ Track List ({ORIGINAL_TRACKS.length})</span>
                </button>
                <span className="text-[10px] text-amber-400 font-mono">
                  {activeTrack.bpm} BPM • {activeTrack.genre}
                </span>
              </div>

              {/* Approved Music Intro Banner (Desktop) */}
              <div className="hidden md:flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#181822] border border-white/10">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-violet-300 mb-0.5">
                    {copy.music.title}
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {copy.music.body}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (isPlaying) {
                      togglePlay();
                    } else {
                      playTrack(activeTrack);
                    }
                  }}
                  className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer border border-white/10"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{isPlaying ? (isTr ? 'Duraklat' : 'Pause') : copy.music.cta}</span>
                </button>
              </div>

              {/* Active Track Hero Header */}
              <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-r from-[#1B1829] via-[#1E1933] to-[#161424] border border-violet-500/30 flex items-center justify-between shadow-lg gap-2">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br ${activeTrack.coverGradient} flex items-center justify-center shadow-md relative shrink-0`}
                  >
                    <Disc3
                      className={`w-6 h-6 sm:w-8 sm:h-8 text-white ${isPlaying ? 'animate-spin' : ''}`}
                      style={{ animationDuration: '4s' }}
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 text-[9px] sm:text-[10px] font-semibold border border-violet-500/30 truncate">
                        {activeTrack.genre}
                      </span>
                      <span className="text-[10px] sm:text-[11px] text-amber-400 font-mono font-bold">{activeTrack.bpm} BPM</span>
                      <span className="hidden sm:inline text-[11px] text-neutral-400">{activeTrack.year}</span>
                    </div>
                    <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight mt-0.5 truncate">{activeTrack.title}</h2>
                    <span className="text-[10px] sm:text-xs text-neutral-400 truncate">Production & Mix: {activeTrack.artist}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={togglePlay}
                  className={`px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-md cursor-pointer transition-all ${
                    isPlaying
                      ? 'bg-emerald-500 text-white shadow-emerald-500/30 hover:bg-emerald-400'
                      : 'bg-violet-600 text-white shadow-violet-600/30 hover:bg-violet-500'
                  }`}
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                  <span className="text-xs">{isPlaying ? 'Pause' : 'Play Track'}</span>
                </button>
              </div>

              {/* Interactive DAW Waveform Arrangement Canvas */}
              <div className="p-4 rounded-xl bg-[#191924] border border-white/10 flex flex-col gap-3 shadow-inner">
                <div className="flex items-center justify-between text-xs text-neutral-400">
                  <div className="flex items-center gap-2">
                    <AudioWaveform className="w-4 h-4 text-violet-400" />
                    <span className="font-bold text-neutral-200">Main Stereo Stem & Waveform</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-emerald-400 font-bold">{formatTime(currentTime)}</span>
                    <span className="text-neutral-600">/</span>
                    <span>{formatTime(duration || activeTrack.durationSeconds || 180)}</span>
                  </div>
                </div>

                {/* Timeline Measure Bar */}
                <div className="h-4 bg-[#111116] rounded-xs flex items-center px-2 text-[9px] font-mono text-neutral-500 border border-white/5">
                  <div className="w-full flex justify-between">
                    <span>1.1</span>
                    <span>9.1</span>
                    <span>17.1 (Drop)</span>
                    <span>25.1</span>
                    <span>33.1</span>
                    <span>41.1 (Outro)</span>
                  </div>
                </div>

                {/* Clickable Waveform Track */}
                <div
                  onClick={handleWaveformClick}
                  className="relative h-28 bg-[#0F0F14] rounded-lg border border-violet-500/20 overflow-hidden cursor-crosshair group shadow-inner flex items-center justify-center px-1"
                >
                  {/* Grid lines */}
                  <div className="absolute inset-0 grid grid-cols-12 pointer-events-none opacity-15">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="border-r border-violet-400 h-full" />
                    ))}
                  </div>

                  {/* Pseudo Waveform Bars */}
                  <div className="flex items-center justify-between gap-[2px] w-full h-full px-2 z-10">
                    {Array.from({ length: 64 }).map((_, i) => {
                      const seed = activeTrack.title.charCodeAt(i % activeTrack.title.length);
                      const baseHeight = Math.abs(Math.sin((i / 64) * Math.PI * 3 + seed)) * 75 + 15;
                      const progress = currentTime / (duration || activeTrack.durationSeconds || 180);
                      const isPassed = i / 64 <= progress;

                      return (
                        <div
                          key={i}
                          className="flex flex-col items-center justify-center flex-1 h-full py-2 pointer-events-none"
                        >
                          <div
                            className={`w-full rounded-full transition-colors duration-100 ${
                              isPassed
                                ? 'bg-gradient-to-t from-violet-500 to-cyan-300 shadow-[0_0_6px_rgba(168,85,247,0.5)]'
                                : 'bg-neutral-700/80 group-hover:bg-neutral-600'
                            }`}
                            style={{ height: `${baseHeight}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Scrubber Playhead Line */}
                  <div
                    className="absolute top-0 bottom-0 w-[2px] bg-cyan-400 shadow-[0_0_10px_#22d3ee] pointer-events-none z-20"
                    style={{
                      left: `${Math.min(
                        100,
                        (currentTime / (duration || activeTrack.durationSeconds || 180)) * 100
                      )}%`,
                    }}
                  >
                    <div className="w-2.5 h-2.5 bg-cyan-400 rotate-45 -ml-1 -mt-0.5 rounded-xs" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-1">
                  <span>
                    {isTr
                      ? '💡 Parça içinde ileri/geri sarmak için dalga formuna tıklayın.'
                      : '💡 Click anywhere along the waveform to scrub or seek through the track.'}
                  </span>
                  <span className="font-mono text-emerald-400 text-xs">
                    {isPlaying
                      ? isTr
                        ? '● CANLI ÇALIYOR'
                        : '● LIVE PLAYING'
                      : isTr
                      ? '○ DURAKLATILDI'
                      : '○ PAUSED'}
                  </span>
                </div>
              </div>

              {/* Dynamic Spectrum EQ Curve (Visual representation) */}
              <div className="p-3.5 rounded-xl bg-[#191924] border border-white/10 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-neutral-200 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {isTr
                        ? 'Gerçek Zamanlı Spektrum Analizörü (Sub 20Hz - Air 20kHz)'
                        : 'Real-Time Spectrum Analyzer (Sub 20Hz - Air 20kHz)'}
                    </span>
                  </span>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {isTr ? 'Ana Çıkış Veriyolu' : 'Master Bus Output'}
                  </span>
                </div>

                <StudioSpectrumCanvas isPlaying={isPlaying} volume={volume} />
              </div>
            </div>
        </div>
      </div>
    )}
  </div>
);
}
