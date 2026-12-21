'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Lock,
  Globe,
  ExternalLink,
  Play,
  Pause,
  Sparkles,
  Github,
} from 'lucide-react';
import { PROJECTS } from '@/data/projects';
import { ORIGINAL_TRACKS } from '@/data/music';
import { getPortfolioCopy, splitTextWithItalicTerms } from '@/data/portfolioCopy';
import { useAudioStore } from '@/stores/useAudioStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { getSiteUrl, SOCIAL_LINKS } from '@/lib/siteConfig';

type CategoryFilter = 'all' | 'advertising' | 'software' | 'music';

interface WebBookmark {
  title: string;
  url: string;
  category: string;
  descriptionTr: string;
  descriptionEn: string;
}

const HOME_WORKS_URL = `${getSiteUrl()}/works`;

const BOOKMARKS: WebBookmark[] = [
  {
    title: 'korumtas.com/works',
    url: HOME_WORKS_URL,
    category: 'Showcase',
    descriptionTr: 'Reklamcılık, yazılım ve müzik prodüksiyonu seçkisi.',
    descriptionEn: 'Curated advertising, software, and music production showcase.',
  },
  {
    title: 'GitHub (@strovem)',
    url: SOCIAL_LINKS.github,
    category: 'Software',
    descriptionTr: 'Açık kaynak depolar, korumtas.com kaynak kodu ve yazılım projeleri.',
    descriptionEn: 'Open-source repositories, korumtas.com source code, and software builds.',
  },
  {
    title: 'LinkedIn',
    url: SOCIAL_LINKS.linkedin,
    category: 'Professional',
    descriptionTr: 'Reklam, yazılım ve ses prodüksiyonu iş birlikleri için LinkedIn profili.',
    descriptionEn: 'Connect on LinkedIn for advertising, software, and audio collaborations.',
  },
  {
    title: 'Instagram',
    url: SOCIAL_LINKS.instagram,
    category: 'Social',
    descriptionTr: 'Stüdyo kesitleri, görsel anlatım ve güncel üretim paylaşımları.',
    descriptionEn: 'Studio sessions, visual storytelling, and recent creative updates.',
  },
];

export const SafariApp: React.FC = () => {
  const [currentUrl, setCurrentUrl] = useState(HOME_WORKS_URL);
  const [inputUrl, setInputUrl] = useState(HOME_WORKS_URL);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'showcase' | 'external'>('showcase');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [externalTitle, setExternalTitle] = useState('');
  const [externalDesc, setExternalDesc] = useState('');

  const isPlaying = useAudioStore((s) => s.isPlaying);
  const currentTrack = useAudioStore((s) => s.currentTrack);
  const playTrack = useAudioStore((s) => s.playTrack);
  const togglePlay = useAudioStore((s) => s.togglePlay);
  const language = useSettingsStore((s) => s.language);
  const isTr = language === 'tr';
  const copy = getPortfolioCopy(language);

  const navTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const handleNavigate = (url: string, title?: string, desc?: string) => {
    setIsLoading(true);
    setCurrentUrl(url);
    setInputUrl(url);

    if (url.includes('korumtas.com/works')) {
      setActiveTab('showcase');
    } else {
      setActiveTab('external');
      setExternalTitle(title || url);
      setExternalDesc(
        desc || (isTr ? 'Harici bağlantı önizlemesi.' : 'External link preview.')
      );
    }

    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => setIsLoading(false), 300);
  };

  const handleReload = () => {
    setIsLoading(true);
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => setIsLoading(false), 400);
  };

  const handleSubmitUrl = (e: React.FormEvent) => {
    e.preventDefault();
    let target = inputUrl.trim();
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      target = 'https://' + target;
    }
    handleNavigate(target);
  };

  const filteredProjects = PROJECTS.filter((p) => {
    if (categoryFilter === 'all') return true;
    return p.discipline === categoryFilter;
  });

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-neutral-900 text-slate-800 dark:text-neutral-100 select-none overflow-hidden font-sans">
      {/* 1. Safari Top Toolbar */}
      <div className="h-11 px-4 flex items-center gap-3 border-b border-black/5 dark:border-white/5 bg-neutral-100/70 dark:bg-neutral-950/40 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-1 text-slate-500 dark:text-neutral-400">
          <button
            type="button"
            onClick={() => handleNavigate(HOME_WORKS_URL)}
            className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title={isTr ? 'Ana Sayfa' : 'Home'}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            className="p-1 rounded-md text-slate-300 dark:text-neutral-600 cursor-not-allowed"
            disabled
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReload}
            className={`p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer ${
              isLoading ? 'animate-spin text-[#007AFF]' : ''
            }`}
            title={isTr ? 'Sayfayı Yenile' : 'Reload Page'}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <form onSubmit={handleSubmitUrl} className="flex-1 max-w-lg mx-auto">
          <div className="relative flex items-center justify-center">
            <Lock className="w-3 h-3 text-emerald-500 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              className="w-full h-7 pl-8 pr-8 rounded-lg bg-black/5 dark:bg-white/10 text-slate-800 dark:text-white text-center text-base sm:text-xs focus:text-left focus:pl-8 focus:outline-none focus:ring-1 focus:ring-[#007AFF]/50 transition-all font-mono"
            />
            {isLoading && (
              <div className="w-3 h-3 rounded-full border-2 border-[#007AFF] border-t-transparent animate-spin absolute right-3" />
            )}
          </div>
        </form>

        <div className="flex items-center gap-1 text-slate-500 dark:text-neutral-400">
          <button
            type="button"
            onClick={() => window.open(currentUrl, '_blank', 'noopener,noreferrer')}
            className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-slate-600 dark:text-neutral-300 cursor-pointer"
            title={isTr ? 'Yeni sekmede aç' : 'Open in new browser tab'}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Bookmarks Bar */}
      <div className="h-8 px-4 flex items-center gap-2 border-b border-black/5 dark:border-white/5 bg-neutral-50/50 dark:bg-neutral-900/50 text-[11px] overflow-x-auto shrink-0 custom-scrollbar">
        {BOOKMARKS.map((bm) => (
          <button
            key={bm.title}
            type="button"
            onClick={() =>
              handleNavigate(bm.url, bm.title, isTr ? bm.descriptionTr : bm.descriptionEn)
            }
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md transition-colors truncate max-w-[170px] cursor-pointer ${
              currentUrl === bm.url
                ? 'bg-black/10 dark:bg-white/15 text-slate-900 dark:text-white font-medium'
                : 'text-slate-600 dark:text-neutral-400 hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <Globe className="w-3 h-3 text-cyan-500 shrink-0" />
            <span className="truncate">{bm.title}</span>
          </button>
        ))}
      </div>

      {/* 3. Main Viewport */}
      <div className="flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8 custom-scrollbar">
        {activeTab === 'showcase' ? (
          <div className="max-w-4xl mx-auto flex flex-col gap-6">
            {/* Header Hero */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-black/5 dark:border-white/5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 text-[10px] font-semibold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3 h-3" />
                  <span>{copy.shortDisciplines}</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {copy.finder.selectedProjectsTitle}
                </h1>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                  {copy.desktopReadme.body}
                </p>
              </div>

              {/* 3-Discipline Category Filter Pills */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-black/5 dark:bg-white/10 text-xs font-medium self-start sm:self-auto overflow-x-auto no-scrollbar max-w-full shrink-0">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    categoryFilter === 'all'
                      ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900'
                  }`}
                >
                  {isTr ? `Tümü (${PROJECTS.length})` : `All (${PROJECTS.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('advertising')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    categoryFilter === 'advertising'
                      ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900'
                  }`}
                >
                  {isTr ? 'Reklamcılık' : 'Advertising'}
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('software')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    categoryFilter === 'software'
                      ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900'
                  }`}
                >
                  {isTr ? 'Yazılım' : 'Software'}
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('music')}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                    categoryFilter === 'music'
                      ? 'bg-white dark:bg-neutral-800 text-slate-900 dark:text-white shadow-xs font-semibold'
                      : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900'
                  }`}
                >
                  {isTr ? 'Müzik & Ses' : 'Music & Audio'}
                </button>
              </div>
            </div>

            {/* Project Showcase Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProjects.map((project) => {
                // Exact track binding — no wrong fallback to Excalibur for unrelated projects
                const matchingTrack = project.relatedTrackId
                  ? ORIGINAL_TRACKS.find((t) => t.id === project.relatedTrackId) || null
                  : null;
                const isCurrentPlaying = Boolean(
                  matchingTrack && isPlaying && currentTrack?.id === matchingTrack.id
                );

                const title = isTr && project.titleTr ? project.titleTr : project.title;
                const description =
                  isTr && project.descriptionTr ? project.descriptionTr : project.description;
                const role = isTr && project.roleTr ? project.roleTr : project.role;
                const highlights =
                  isTr && project.highlightsTr ? project.highlightsTr : project.highlights;

                return (
                  <div
                    key={project.id}
                    className="p-5 rounded-2xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-black/5 dark:border-white/5 hover:bg-white dark:hover:bg-neutral-800 transition-all flex flex-col justify-between group shadow-xs hover:shadow-md"
                  >
                    <div>
                      {/* Top Meta Bar */}
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[10px] font-semibold tracking-wider uppercase text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                          {role}
                        </span>
                        <span className="text-xs font-mono text-slate-400 dark:text-neutral-500">
                          {project.date}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                        {title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-neutral-300 mt-2 leading-relaxed">
                        {splitTextWithItalicTerms(description, project.italicTerms).map((segment, idx) =>
                          segment.italic ? (
                            <em key={idx} className="italic">
                              {segment.text}
                            </em>
                          ) : (
                            <React.Fragment key={idx}>{segment.text}</React.Fragment>
                          )
                        )}
                      </p>

                      {highlights && highlights.length > 0 && (
                        <div className="mt-3.5 space-y-1.5 pt-3 border-t border-black/5 dark:border-white/5">
                          {highlights.map((h, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-neutral-400 leading-normal"
                            >
                              <span className="text-cyan-500 font-bold shrink-0">✓</span>
                              <span>{h}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Bottom Action: Audio Preview OR Live/GitHub Link */}
                    <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {project.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-slate-600 dark:text-neutral-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {matchingTrack ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (isCurrentPlaying) {
                              togglePlay();
                            } else {
                              playTrack(matchingTrack);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shadow-xs shrink-0 ${
                            isCurrentPlaying
                              ? 'bg-emerald-600 text-white animate-pulse'
                              : 'bg-[#007AFF] text-white hover:bg-blue-600'
                          }`}
                        >
                          {isCurrentPlaying ? (
                            <>
                              <Pause className="w-3 h-3 fill-current" />
                              <span>{isTr ? 'Çalıyor' : 'Playing'}</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 fill-current ml-0.5" />
                              <span>{isTr ? 'Dinle' : 'Preview'}</span>
                            </>
                          )}
                        </button>
                      ) : project.githubUrl ? (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all shadow-xs shrink-0"
                        >
                          <Github className="w-3 h-3" />
                          <span>GitHub</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* External Profile Preview */
          <div className="max-w-2xl mx-auto flex flex-col items-center text-center gap-4 py-8">
            <div className="w-16 h-16 rounded-2xl bg-[#007AFF]/15 text-[#007AFF] flex items-center justify-center border border-[#007AFF]/20">
              <Globe className="w-8 h-8" />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                {isTr ? 'SSL Güvenli • Harici Bağlantı' : 'SSL Secured • External Destination'}
              </span>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                {externalTitle}
              </h1>
              <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto mt-1 font-mono break-all">
                {currentUrl}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-black/5 dark:border-white/5 max-w-md text-xs text-slate-600 dark:text-neutral-300 leading-relaxed text-left">
              {externalDesc}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.open(currentUrl, '_blank', 'noopener,noreferrer')}
                className="px-4 py-2 rounded-lg bg-[#007AFF] hover:bg-[#007AFF]/90 text-white font-medium text-xs flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <span>{isTr ? 'Yeni Sekmede Aç' : 'Open in External Tab'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleNavigate(HOME_WORKS_URL)}
                className="px-4 py-2 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-700 dark:text-neutral-200 font-medium text-xs transition-colors cursor-pointer"
              >
                {isTr ? 'Çalışmalara Dön' : 'Back to Works'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
