'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Compass, MessageCircle, X, Megaphone, Code2, Music2 } from 'lucide-react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useAudioStore } from '@/stores/useAudioStore';
import { useWindowStore } from '@/stores/useWindowStore';
import { ORIGINAL_TRACKS } from '@/data/music';

interface QuickStartHeroCardProps {
  onDismiss: () => void;
  isMobile?: boolean;
}

export function QuickStartHeroCard({ onDismiss, isMobile = false }: QuickStartHeroCardProps) {
  const language = useSettingsStore((s) => s.language);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const currentTrack = useAudioStore((s) => s.currentTrack);
  const playTrack = useAudioStore((s) => s.playTrack);
  const togglePlay = useAudioStore((s) => s.togglePlay);
  const openWindow = useWindowStore((s) => s.openWindow);
  const isTr = language === 'tr';

  const handlePlayMusic = () => {
    if (currentTrack) {
      togglePlay();
    } else {
      playTrack(ORIGINAL_TRACKS[0]);
    }
    openWindow('studio');
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.97 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      data-desktop-item="true"
      aria-label={isTr ? 'Hüseyin Korumtaş Hızlı Başlangıç Kartı' : 'Hüseyin Korumtaş Quick Start Card'}
      className={`pointer-events-auto relative rounded-2xl border border-white/40 dark:border-white/15 bg-white/78 dark:bg-[#161822]/82 backdrop-blur-2xl shadow-[0_20px_50px_rgba(15,23,42,0.22)] text-slate-900 dark:text-white ${
        isMobile ? 'w-full max-w-sm p-4' : 'w-[540px] max-w-[calc(100vw-32px)] p-5'
      }`}
    >
      <button
        type="button"
        onClick={onDismiss}
        aria-label={isTr ? 'Kartı kapat' : 'Dismiss card'}
        title={isTr ? 'Masaüstüne geç' : 'Dismiss to desktop'}
        className="absolute top-3 right-3 p-1.5 rounded-full text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Top identity row */}
      <div className="pr-7">
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25">
            <Megaphone className="w-3 h-3" />
            {isTr ? 'Reklamcılık' : 'Advertising'}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/25">
            <Code2 className="w-3 h-3" />
            {isTr ? 'Yazılım' : 'Software'}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-500/15 text-violet-800 dark:text-violet-300 border border-violet-500/25">
            <Music2 className="w-3 h-3" />
            {isTr ? 'Müzik & Ses Prodüksiyonu' : 'Music & Sound Production'}
          </span>
        </div>

        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          Hüseyin Korumtaş
        </h1>
        <p className="text-xs text-slate-600 dark:text-neutral-300 mt-1 leading-relaxed">
          {isTr
            ? 'Marka jingle’ları, 17 özgün parça ve bu etkileşimli macOS web stüdyosu — reklam, kod ve sesin kesişimi.'
            : 'Commercial jingles, 17 original tracks, and this interactive macOS web studio — at the intersection of advertising, code, and sound.'}
        </p>
      </div>

      {/* 3 Primary CTAs */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handlePlayMusic}
          className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 active:scale-[0.98] transition-all text-xs font-semibold shadow-sm cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span>{isPlaying ? (isTr ? 'Studio’yu Aç' : 'Open Studio') : (isTr ? 'Müziği Dinle' : 'Play Music')}</span>
        </button>

        <button
          type="button"
          onClick={() => openWindow('safari')}
          className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 border border-black/10 dark:border-white/10 text-slate-800 dark:text-neutral-100 active:scale-[0.98] transition-all text-xs font-semibold cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5 text-sky-500" />
          <span>{isTr ? 'İşlerimi Gör' : 'View Works'}</span>
        </button>

        <button
          type="button"
          onClick={() => openWindow('messages')}
          className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 active:scale-[0.98] transition-all text-xs font-semibold cursor-pointer"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>{isTr ? 'İletişime Geç' : 'Contact'}</span>
        </button>
      </div>
    </motion.section>
  );
}
