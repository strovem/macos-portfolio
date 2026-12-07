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
  Heart,
  Github,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '@/data/skills';
import { EXPERIENCE } from '@/data/experience';
import { useWindowStore } from '@/stores/useWindowStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/lib/siteConfig';

interface NoteItem {
  id: 'bio' | 'experience' | 'skills' | 'philosophy';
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
    titleTr: '👋 Tanıtım & Biyografi',
    titleEn: '👋 Introduction & Bio',
    categoryTr: 'Kişisel',
    categoryEn: 'Personal',
    dateTr: '2026',
    dateEn: '2026',
    snippetTr: 'Hüseyin Korumtaş — Reklamcılık, Yazılım ve Müzik Prodüksiyonu...',
    snippetEn: 'Hüseyin Korumtaş — Advertising, Software & Music Production...',
    icon: <Sparkles className="w-4 h-4 text-amber-500" />,
  },
  {
    id: 'experience',
    titleTr: '💼 Disiplinler & Deneyim',
    titleEn: '💼 Disciplines & Experience',
    categoryTr: 'Çalışma Alanları',
    categoryEn: 'Practice',
    dateTr: '2026',
    dateEn: '2026',
    snippetTr: 'Reklamcılık, etkileşimli web yazılımı ve 17 özgün ses prodüksiyonu...',
    snippetEn: 'Advertising, interactive web software, and 17 original audio productions...',
    icon: <Briefcase className="w-4 h-4 text-emerald-500" />,
  },
  {
    id: 'skills',
    titleTr: '🛠 Üretim & Teknik Yetkinlikler',
    titleEn: '🛠 Production & Technical Stack',
    categoryTr: 'Yetkinlikler',
    categoryEn: 'Capabilities',
    dateTr: '2026',
    dateEn: '2026',
    snippetTr: 'Reklam kurgusu, Next.js/Web Audio ve Ableton/Logic ses tasarımı...',
    snippetEn: 'Commercial direction, Next.js/Web Audio, and Ableton/Logic sound design...',
    icon: <Code2 className="w-4 h-4 text-blue-500" />,
  },
  {
    id: 'philosophy',
    titleTr: '💡 Vizyon & Üretim Yaklaşımı',
    titleEn: '💡 Vision & Production Philosophy',
    categoryTr: 'Yaklaşım',
    categoryEn: 'Mindset',
    dateTr: '2026',
    dateEn: '2026',
    snippetTr: 'Fikirleri dokunulabilir, duyulabilir ve hatırlanır deneyimlere dönüştürmek...',
    snippetEn: 'Turning ideas into tangible, audible, unforgettable experiences...',
    icon: <Heart className="w-4 h-4 text-rose-500" />,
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
      textToCopy += `Hüseyin Korumtaş — ${
        isTr
          ? 'Reklamcılık · Yazılım · Müzik & Ses Prodüksiyonu'
          : 'Advertising · Software · Music & Sound Production'
      }\n"Ideas into experiences."\nEmail: ${CONTACT_EMAIL}\nLinkedIn: ${SOCIAL_LINKS.linkedin}\nInstagram: ${SOCIAL_LINKS.instagram}\nGitHub: ${SOCIAL_LINKS.github}`;
    } else if (selectedNote.id === 'experience') {
      textToCopy += EXPERIENCE.map(
        (exp) =>
          `${isTr ? exp.roleTr : exp.role} — ${isTr ? exp.companyTr : exp.company} (${
            isTr ? exp.periodTr : exp.period
          })\n${isTr ? exp.descriptionTr : exp.description}`
      ).join('\n\n');
    } else if (selectedNote.id === 'skills') {
      textToCopy += SKILL_CATEGORIES.map(
        (c) => `${c.name}:\n` + c.skills.map((s) => `  - ${s.name} (${s.level}%)`).join('\n')
      ).join('\n\n');
    } else {
      textToCopy += isTr
        ? 'Fikirleri deneyimlere dönüştürmek: reklam anlatımı, yazılım mühendisliği ve özgün ses tasarımının birleşimi.'
        : 'Ideas into experiences: uniting commercial storytelling, interactive engineering, and original sound design.';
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
          {isTr ? `${NOTES.length} Not • Hüseyin Korumtaş Studio` : `${NOTES.length} Notes • Hüseyin Korumtaş Studio`}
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
          {/* Note 1: Introduction & Bio */}
          {selectedNote.id === 'bio' && (
            <div className="max-w-2xl mx-auto flex flex-col gap-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20 uppercase tracking-wider">
                  {isTr ? 'Reklam · Yazılım · Müzik Prodüksiyonu' : 'Advertising · Software · Music Production'}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                  Hüseyin Korumtaş
                </h1>
                <p className="text-sm font-medium text-amber-600 dark:text-amber-400 mt-1 italic">
                  &ldquo;Ideas into experiences.&rdquo;
                </p>
              </div>

              {/* Bio Highlights Card */}
              <div className="p-4 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/60 border border-black/5 dark:border-white/5 flex flex-col gap-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-neutral-400">
                  {isTr ? 'Hızlı Özet' : 'Quick Snapshot'}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">{isTr ? 'Alanlar' : 'Disciplines'}</span>
                    <strong className="text-slate-800 dark:text-white">
                      {isTr ? 'Reklam · Yazılım · Ses' : 'Ads · Software · Audio'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">{isTr ? 'Motto' : 'Motto'}</span>
                    <strong className="text-slate-800 dark:text-white">Ideas into experiences</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Email</span>
                    <strong className="text-slate-800 dark:text-white truncate block">{CONTACT_EMAIL}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">{isTr ? 'Öne Çıkan' : 'Featured'}</span>
                    <strong className="text-slate-800 dark:text-white">
                      {isTr ? 'Casper Excalibur & 17 Parça' : 'Casper Excalibur & 17 Tracks'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">{isTr ? 'Durum' : 'Status'}</span>
                    <strong className="text-emerald-500">
                      {isTr ? 'Yeni İş Birliklerine Açık' : 'Available for Collaborations'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">{isTr ? 'Kanallar' : 'Channels'}</span>
                    <strong className="text-amber-500">LinkedIn • Instagram • GitHub</strong>
                  </div>
                </div>
              </div>

              {/* Detailed Narrative */}
              <div className="prose dark:prose-invert text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-neutral-300 flex flex-col gap-4">
                {isTr ? (
                  <>
                    <p>
                      Reklamcılık, yazılım ve müzik prodüksiyonu kesişiminde çalışan çok disiplinli bir üreticiyim.
                      Markalar için akılda kalıcı kampanya müzikleri ve işitsel kimlikler besteliyor, aynı zamanda bu
                      deneyimleri tarayıcıda yaşatan etkileşimli web uygulamaları geliştiriyorum.
                    </p>
                    <p>
                      Casper Excalibur için ürettiğim ticari jingle çalışmasından Studio içinde dinlenebilen 17 özgün
                      elektronik parçaya ve şu an gezindiğin <strong>korumtas.com</strong> macOS Web OS arayüzüne
                      kadar her projede fikri tek bir bütün deneyim olarak kurguluyorum.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      I work at the intersection of advertising, software engineering, and music production. I craft
                      memorable commercial jingles and sonic brand identities while also building interactive web
                      products that bring those creative worlds to life in the browser.
                    </p>
                    <p>
                      From the commercial jingle produced for Casper Excalibur and 17 original electronic tracks inside
                      Studio to this interactive <strong>korumtas.com</strong> macOS Web OS, every project turns an
                      abstract idea into a direct, memorable experience.
                    </p>
                  </>
                )}
              </div>

              {/* Call to Actions & Direct Links */}
              <div className="pt-4 border-t border-black/5 dark:border-white/5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openWindow('messages')}
                  className="px-4 py-2 rounded-lg bg-[#007AFF] hover:bg-[#007AFF]/90 text-white font-medium text-xs flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <span>{isTr ? 'Doğrudan Mesaj Gönder' : 'Direct Message'}</span>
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

          {/* Note 2: Real 3-Discipline Practice & Experience */}
          {selectedNote.id === 'experience' && (
            <div className="max-w-3xl mx-auto flex flex-col gap-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase tracking-wider">
                  {isTr ? 'Üç Ana Disiplin' : 'Three Core Disciplines'}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                  {isTr ? 'Hüseyin Korumtaş Studio — Çalışma Alanları' : 'Hüseyin Korumtaş Studio — Practice Areas'}
                </h1>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                  {isTr
                    ? 'Reklamcılık, yazılım geliştirme ve müzik/ses prodüksiyonu odağında doğrulanmış üretimler.'
                    : 'Verified work spanning commercial advertising, interactive web engineering, and music/sound production.'}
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

          {/* Note 4: Creative Production Philosophy */}
          {selectedNote.id === 'philosophy' && (
            <div className="max-w-2xl mx-auto flex flex-col gap-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20 uppercase tracking-wider">
                  {isTr ? 'Yaklaşım & Vizyon' : 'Mindset & Vision'}
                </span>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
                  Ideas into Experiences
                </h1>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                  {isTr
                    ? 'Reklam, yazılım ve müziği aynı çatı altında birleştiren temel üretim ilkeleri.'
                    : 'Core principles guiding how I unite advertising, code, and music into cohesive experiences.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-black/5 dark:border-white/5 flex flex-col gap-2">
                  <div className="text-rose-500 font-bold text-base">
                    {isTr ? '01. Önce Duygu' : '01. Emotion First'}
                  </div>
                  <h3 className="font-semibold text-xs text-slate-900 dark:text-white">
                    {isTr ? 'Anı mekanikten önce gelir' : 'Memories beat mechanics'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                    {isTr
                      ? 'İyi bir reklam jingle’ı, parça veya arayüz önce hissedilir, sonra anlaşılır. Ses dokusu, görsel ritim ve etkileşim tek bir duyguya hizmet eder.'
                      : 'Great experiences are felt before they are analyzed. Sonic texture, visual rhythm, and interaction serve one unified emotional impression.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-black/5 dark:border-white/5 flex flex-col gap-2">
                  <div className="text-blue-500 font-bold text-base">
                    {isTr ? '02. Fikirden Ürüne' : '02. Ideas Into Experiences'}
                  </div>
                  <h3 className="font-semibold text-xs text-slate-900 dark:text-white">
                    {isTr ? 'Uygulama köprüdür' : 'Execution is the bridge'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                    {isTr
                      ? 'Sunumda kalan fikir sadece bir niyettir. Gerçek üretim, soyut bir kavramı insanların tıklayıp dinleyebileceği somut bir deneyime çevirmektir.'
                      : 'An idea in a slide deck is just a wish. True craft pulls an abstract concept into a real product people can touch, click, and hear.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-black/5 dark:border-white/5 flex flex-col gap-2">
                  <div className="text-emerald-500 font-bold text-base">
                    {isTr ? '03. İşitsel & Mekânsal Derinlik' : '03. Sonic & Spatial Depth'}
                  </div>
                  <h3 className="font-semibold text-xs text-slate-900 dark:text-white">
                    {isTr ? 'Görünmeyen katman' : 'The invisible layer'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                    {isTr
                      ? 'Ses, zamanlama ve mikro geri bildirim sıradan bir dijital işi akılda kalıcı kılar. Ses tasarımını sonradan eklenen bir süs değil, ana hikâye katmanı olarak görürüm.'
                      : 'Sound, timing, and tactile feedback transform ordinary media into unforgettable moments. Audio and motion are primary storytelling layers.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-100/70 dark:bg-neutral-800/50 border border-black/5 dark:border-white/5 flex flex-col gap-2">
                  <div className="text-amber-500 font-bold text-base">
                    {isTr ? '04. Oyunsu Özgünlük' : '04. Joyful Craft'}
                  </div>
                  <h3 className="font-semibold text-xs text-slate-900 dark:text-white">
                    {isTr ? 'Merak yeni formatlar doğurur' : 'Playfulness breeds originality'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                    {isTr
                      ? 'Alışılagelmiş şablonlar yerine merakla denemek, hem markalar hem dijital ürünler için farklılaşan işler üretmenin en güçlü yoludur.'
                      : 'Curiosity and willingness to test unconventional formats consistently unlock work that stands apart.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
