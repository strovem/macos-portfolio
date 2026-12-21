'use client';

import React, { useState } from 'react';
import {
  Search,
  Check,
  Copy,
  Briefcase,
  Sparkles,
  Calendar,
  MapPin,
  ExternalLink,
  ChevronRight,
  Code2,
  Github,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '@/data/skills';
import { EXPERIENCE } from '@/data/experience';
import { getPortfolioCopy, PORTFOLIO_COPY } from '@/data/portfolioCopy';
import { useWindowStore } from '@/stores/useWindowStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/lib/siteConfig';

interface NoteItem {
  id: 'bio' | 'experience' | 'skills';
  titleTr: string;
  titleEn: string;
  categoryTr: string;
  categoryEn: string;
  dateTr: string;
  dateEn: string;
  snippetTr: string;
  snippetEn: string;
  icon: React.ReactNode;
}

const NOTES: NoteItem[] = [
  {
    id: 'bio',
    titleTr: PORTFOLIO_COPY.tr.notesAbout.title,
    titleEn: PORTFOLIO_COPY.en.notesAbout.title,
    categoryTr: 'Kişisel',
    categoryEn: 'Personal',
    dateTr: '2026',
    dateEn: '2026',
    snippetTr: PORTFOLIO_COPY.tr.notesAbout.paragraphs[0],
    snippetEn: PORTFOLIO_COPY.en.notesAbout.paragraphs[0],
    icon: <Sparkles className="w-4 h-4 text-amber-500" />,
  },
  {
    id: 'experience',
    titleTr: 'Eğitim & Çalışmalar',
    titleEn: 'Education & Work',
    categoryTr: 'Deneyim',
    categoryEn: 'Experience',
    dateTr: '2026',
    dateEn: '2026',
    snippetTr: 'Anadolu Üniversitesi, set sesi, yazılım ve 17 özgün parça...',
    snippetEn: 'Anadolu University, location sound, software and 17 original tracks...',
    icon: <Briefcase className="w-4 h-4 text-emerald-500" />,
  },
  {
    id: 'skills',
    titleTr: 'Araçlar & Yetkinlikler',
    titleEn: 'Tools & Skills',
    categoryTr: 'Yetkinlikler',
    categoryEn: 'Skills',
    dateTr: '2026',
    dateEn: '2026',
    snippetTr: 'FL Studio, set sesi, kampanya stratejisi ve yapay zekâ araçları...',
    snippetEn: 'FL Studio, location sound, campaign strategy and AI tools...',
    icon: <Code2 className="w-4 h-4 text-blue-500" />,
  },
];

export const NotesApp: React.FC = () => {
  const [selectedNoteId, setSelectedNoteId] = useState<NoteItem['id']>('bio');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list');

  const openWindow = useWindowStore((state) => state.openWindow);
  const language = useSettingsStore((state) => state.language);
  const isTr = language === 'tr';
  const copy = getPortfolioCopy(language);

  const filteredNotes = NOTES.filter((n) => {
    const q = searchQuery.toLowerCase();
    return (
      (isTr ? n.titleTr : n.titleEn).toLowerCase().includes(q) ||
      (isTr ? n.snippetTr : n.snippetEn).toLowerCase().includes(q) ||
      (isTr ? n.categoryTr : n.categoryEn).toLowerCase().includes(q)
    );
  });

  const selectedNote = NOTES.find((n) => n.id === selectedNoteId) || NOTES[0];

  const handleCopyNote = () => {
    const title = isTr ? selectedNote.titleTr : selectedNote.titleEn;
    let textToCopy = `${title}\n\n`;
    if (selectedNote.id === 'bio') {
      textToCopy += `${copy.brand}\n\n${copy.notesAbout.paragraphs.join('\n\n')}\n\nEmail: ${CONTACT_EMAIL}\nLinkedIn: ${SOCIAL_LINKS.linkedin}\nInstagram: ${SOCIAL_LINKS.instagram}\nGitHub: ${SOCIAL_LINKS.github}`;
    } else if (selectedNote.id === 'experience') {
      textToCopy += EXPERIENCE.map(
        (exp) =>
          `${isTr ? exp.roleTr : exp.role} — ${isTr ? exp.companyTr : exp.company} (${
            isTr ? exp.periodTr : exp.period
          })\n${isTr ? exp.descriptionTr : exp.description}`
      ).join('\n\n');
    } else {
      textToCopy += SKILL_CATEGORIES.map(
        (c) => `${c.name}:\n` + c.skills.map((s) => `  - ${s.name} (${s.level}%)`).join('\n')
      ).join('\n\n');
    }
    navigator.clipboard.writeText(textToCopy).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex h-full w-full bg-white dark:bg-neutral-900 text-slate-800 dark:text-neutral-100 select-none overflow-hidden font-sans">
      {/* 1. Left Notes List Panel */}
      <div
        className={`${
          mobileView === 'detail' ? 'hidden' : 'flex'
        } md:flex w-full md:w-64 shrink-0 bg-neutral-100/70 dark:bg-neutral-950/40 border-r border-black/5 dark:border-white/5 flex-col justify-between backdrop-blur-md`}
      >
        <div>
          {/* Notes Search Header */}
          <div className="p-3 border-b border-black/5 dark:border-white/5">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTr ? 'Notlarda ara...' : 'Search notes...'}
                className="w-full h-8 pl-8 pr-3 text-base sm:text-xs rounded-lg bg-black/5 dark:bg-white/10 text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
              />
            </div>
          </div>

          {/* Notes List */}
          <div className="p-2 flex flex-col gap-1 overflow-y-auto max-h-[calc(100vh-160px)] custom-scrollbar">
            {filteredNotes.map((note) => {
              const isSelected = selectedNote.id === note.id;
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => {
                    setSelectedNoteId(note.id);
                    setMobileView('detail');
                  }}
                  className={`w-full p-2.5 rounded-lg text-left transition-colors flex flex-col gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/20 dark:bg-amber-500/25 border border-amber-500/30'
                      : 'hover:bg-black/5 dark:hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-900 dark:text-white truncate">
                      {note.icon}
                      <span className="truncate">{isTr ? note.titleTr : note.titleEn}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-neutral-400">
                    <span>{isTr ? note.dateTr : note.dateEn}</span>
                    <span>•</span>
                    <span className="truncate">{isTr ? note.snippetTr : note.snippetEn}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Note Count */}
        <div className="p-3 border-t border-black/5 dark:border-white/5 text-[11px] text-center text-slate-400 dark:text-neutral-500">
          {isTr ? `${NOTES.length} Not · korumtas.com` : `${NOTES.length} Notes · korumtas.com`}
        </div>
      </div>

      {/* 2. Right Note Viewer & Content Pane */}
      <div
        className={`${
          mobileView === 'list' ? 'hidden' : 'flex'
        } md:flex flex-1 flex-col h-full overflow-hidden bg-amber-50/20 dark:bg-neutral-900`}
      >
        {/* Note Action Toolbar */}
        <div className="h-11 px-3 sm:px-6 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-white/50 dark:bg-neutral-900/50 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className="flex md:hidden items-center gap-1 text-amber-500 hover:text-amber-600 font-semibold text-xs mr-2 cursor-pointer"
            >
              <span>‹ {isTr ? 'Notlar' : 'Notes'}</span>
            </button>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-neutral-500">
              <Calendar className="w-3.5 h-3.5" />
              <span>{isTr ? selectedNote.dateTr : selectedNote.dateEn}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyNote}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-700 dark:text-neutral-300 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500 font-medium">{isTr ? 'Kopyalandı!' : 'Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{isTr ? 'Notu Kopyala' : 'Copy Note'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Note Body Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 custom-scrollbar">
          {/* Note 1: About Me */}
          {selectedNote.id === 'bio' && (
            <div className="max-w-2xl mx-auto flex flex-col gap-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                  {copy.shortDisciplines}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                  {copy.notesAbout.title}
                </h1>
                <p className="text-xs font-medium text-slate-500 dark:text-neutral-400 mt-1">
                  {copy.brand}
                </p>
              </div>

              {/* Approved About Me Narrative */}
              <div className="prose dark:prose-invert text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-neutral-300 flex flex-col gap-4">
                {copy.notesAbout.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* Grounded Quick Snapshot */}
              <div className="p-4 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/60 border border-black/5 dark:border-white/5 flex flex-col gap-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">
                      {copy.notesAbout.educationLabel}
                    </span>
                    <strong className="text-slate-800 dark:text-white">
                      {copy.notesAbout.educationValue}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Email</span>
                    <strong className="text-slate-800 dark:text-white truncate block">
                      {CONTACT_EMAIL}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Call to Actions & Direct Links */}
              <div className="pt-4 border-t border-black/5 dark:border-white/5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openWindow('messages')}
                  className="px-4 py-2 rounded-lg bg-[#007AFF] hover:bg-[#007AFF]/90 text-white font-medium text-xs flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <span>{copy.messagesContact.cta}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={SOCIAL_LINKS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-800 dark:text-white font-medium text-xs flex items-center gap-1.5 transition-colors"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-800 dark:text-white font-medium text-xs flex items-center gap-1.5 transition-colors"
                >
                  <span>Instagram</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={SOCIAL_LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-slate-800 dark:text-white font-medium text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          )}

          {/* Note 2: Education & Experience */}
          {selectedNote.id === 'experience' && (
            <div className="max-w-3xl mx-auto flex flex-col gap-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                  {isTr ? 'Eğitim & Çalışmalar' : 'Education & Work'}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                  {copy.brand}
                </h1>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                  {copy.desktopReadme.body}
                </p>
              </div>

              <div className="flex flex-col gap-4">
                {EXPERIENCE.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-black/5 dark:border-white/5 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          {isTr ? item.roleTr : item.role}
                        </h2>
                        <div className="text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-2 mt-0.5">
                          <span className="font-medium text-slate-700 dark:text-neutral-300">
                            {isTr ? item.companyTr : item.company}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {item.location}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-slate-600 dark:text-neutral-300">
                        {isTr ? item.periodTr : item.period}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                      {isTr ? item.descriptionTr : item.description}
                    </p>

                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-neutral-300">
                      {(isTr ? item.achievementsTr : item.achievements).map((ach, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-500 font-bold shrink-0">✓</span>
                          <span>{ach}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white dark:bg-neutral-900 border border-black/5 dark:border-white/10 text-slate-600 dark:text-neutral-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Note 3: Skills Matrix */}
          {selectedNote.id === 'skills' && (
            <div className="max-w-3xl mx-auto flex flex-col gap-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 uppercase tracking-wider">
                  {isTr ? 'Yetkinlik Matrisi' : 'Capability Matrix'}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                  {isTr ? 'Reklam, Yazılım & Ses Üretim Araçları' : 'Advertising, Software & Audio Craft'}
                </h1>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                  {isTr
                    ? 'Marka kampanyaları, etkileşimli web uygulamaları ve elektronik müzik prodüksiyonunda aktif kullanılan araç seti.'
                    : 'Core workflows actively applied across commercial campaigns, interactive web apps, and electronic music production.'}
                </p>
              </div>

              <div className="flex flex-col gap-6">
                {SKILL_CATEGORIES.map((category) => (
                  <div
                    key={category.name}
                    className="p-4 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-black/5 dark:border-white/5"
                  >
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-neutral-200 mb-3 flex items-center justify-between">
                      <span>{category.name}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        {category.skills.length} {isTr ? 'Alan' : 'Core Areas'}
                      </span>
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {category.skills.map((skill) => (
                        <div
                          key={skill.name}
                          className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-black/5 dark:border-white/5 flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {skill.name}
                            </span>
                            <span className="text-[11px] font-mono text-[#007AFF]">
                              {skill.level}%
                            </span>
                          </div>

                          <div className="w-full h-1.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                              style={{ width: `${skill.level}%` }}
                            />
                          </div>

                          {skill.highlight && (
                            <div className="text-[10px] text-slate-500 dark:text-neutral-400 truncate">
                              {skill.highlight}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
