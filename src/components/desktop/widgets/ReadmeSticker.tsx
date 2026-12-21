'use client';

import React from 'react';
import { DesktopCardItem } from '@/types/os';
import { FileText, ArrowUpRight } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useWindowStore } from '@/stores/useWindowStore';
import { getPortfolioCopy } from '@/data/portfolioCopy';

interface ReadmeStickerProps {
  item: DesktopCardItem;
  onOpenApp?: () => void;
}

export function ReadmeSticker({ item, onOpenApp }: ReadmeStickerProps) {
  const { t, language } = useTranslation();
  const copy = getPortfolioCopy(language);
  const openWindow = useWindowStore((state) => state.openWindow);
  const openFinderToSection = useWindowStore((state) => state.openFinderToSection);

  return (
    <div className="relative w-full max-w-[330px] sm:w-[320px] p-4 rounded-sm font-mono text-neutral-800 bg-[#FEF08A] dark:bg-[#FDE047] border border-yellow-300/80 shadow-xl select-none transition-shadow hover:shadow-2xl">
      {/* Scotch Tape / Pin at top center */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-14 h-5 bg-white/60 dark:bg-white/40 backdrop-blur-sm border border-white/50 shadow-sm rotate-[-1deg] rounded-[1px] pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-800/15">
        <div className="flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-neutral-700" />
          <span className="font-bold text-xs tracking-tight text-neutral-900">
            {item.title}
          </span>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/10 text-neutral-800">
          {t('readmeTag')}
        </span>
      </div>

      {/* Greeting / Heading */}
      <div className="text-xs font-bold text-neutral-900 mb-2 leading-snug">
        {copy.desktopReadme.heading}
      </div>

      {/* Main Content */}
      <div className="space-y-1.5 text-[11px] leading-[1.45] text-neutral-800 mb-3">
        {copy.desktopReadme.paragraphs.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>

      {/* Bottom Row: Primary CTA, secondary links & sonic emblem */}
      <div className="pt-2.5 border-t border-neutral-800/15 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              openFinderToSection('documents');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold rounded-full bg-neutral-900 text-yellow-200 hover:bg-neutral-800 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <span>{t('readmeProjectsCta')}</span>
            <ArrowUpRight className="w-2.5 h-2.5" />
          </button>

          {/* Sonic Wave Emblem */}
          <div
            className="flex items-end gap-[2px] h-4 opacity-70 shrink-0"
            aria-hidden="true"
            title="Hüseyin Korumtaş · korumtas.com"
          >
            <span className="w-[2px] h-1.5 rounded-full bg-neutral-800" />
            <span className="w-[2px] h-3 rounded-full bg-neutral-800" />
            <span className="w-[2px] h-4 rounded-full bg-neutral-800" />
            <span className="w-[2px] h-2.5 rounded-full bg-neutral-800" />
            <span className="w-[2px] h-1.5 rounded-full bg-neutral-800" />
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[10px] font-semibold text-neutral-800">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              openFinderToSection('music');
            }}
            className="hover:underline underline-offset-2 cursor-pointer"
          >
            {t('readmeMusicCta')}
          </button>
          <span className="text-neutral-600" aria-hidden="true">·</span>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenApp) {
                onOpenApp();
              } else {
                openWindow('notes');
              }
            }}
            className="hover:underline underline-offset-2 cursor-pointer"
          >
            {t('readmeAboutCta')}
          </button>
        </div>
      </div>
    </div>
  );
}
