'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Search,
  CheckCheck,
  AlertCircle,
  Loader2,
  Mail,
  ExternalLink,
} from 'lucide-react';
import { playMessageSentSound } from '@/utils/soundEffects';
import { useNotificationStore } from '@/stores/useNotificationStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { CONTACT_EMAIL } from '@/lib/siteConfig';
import { buildContactMailtoHref } from '@/lib/contactMail';
import { getPortfolioCopy, PORTFOLIO_COPY } from '@/data/portfolioCopy';

interface ChatMessage {
  id: string;
  sender: 'user' | 'huseyin';
  text: string;
  time: string;
  status?: 'sending' | 'delivered' | 'fallback';
  mailtoHref?: string;
}

interface ChatThread {
  id: 'huseyin' | 'collaboration';
  nameTr: string;
  nameEn: string;
  roleTr: string;
  roleEn: string;
  avatarText: string;
  avatarBg: string;
  messages: ChatMessage[];
}

function createInitialThreads(lang: 'tr' | 'en'): ChatThread[] {
  const copy = getPortfolioCopy(lang);
  return [
    {
      id: 'huseyin',
      nameTr: 'Hüseyin Korumtaş',
      nameEn: 'Hüseyin Korumtaş',
      roleTr: PORTFOLIO_COPY.tr.shortDisciplines,
      roleEn: PORTFOLIO_COPY.en.shortDisciplines,
      avatarText: 'HK',
      avatarBg: 'bg-gradient-to-tr from-blue-500 to-indigo-600',
      messages: [
        {
          id: 'h1',
          sender: 'huseyin',
          text: copy.messagesContact.appMessages[0],
          time: lang === 'tr' ? 'Şimdi' : 'Now',
        },
        {
          id: 'h2',
          sender: 'huseyin',
          text: copy.messagesContact.appMessages[1],
          time: lang === 'tr' ? 'Şimdi' : 'Now',
        },
      ],
    },
    {
      id: 'collaboration',
      nameTr: 'Proje & İşbirliği',
      nameEn: 'Projects & Collaborations',
      roleTr: PORTFOLIO_COPY.tr.messagesContact.title,
      roleEn: PORTFOLIO_COPY.en.messagesContact.title,
      avatarText: 'PR',
      avatarBg: 'bg-gradient-to-tr from-emerald-500 to-teal-600',
      messages: [
        {
          id: 'r1',
          sender: 'huseyin',
          text: copy.messagesContact.appMessages[0],
          time: lang === 'tr' ? 'Şimdi' : 'Now',
        },
        {
          id: 'r2',
          sender: 'huseyin',
          text: copy.messagesContact.appMessages[1],
          time: lang === 'tr' ? 'Şimdi' : 'Now',
        },
      ],
    },
  ];
}

export const MessagesApp: React.FC = () => {
  const language = useSettingsStore((s) => s.language);
  const copy = getPortfolioCopy(language);
  const [threads, setThreads] = useState<ChatThread[]>(() => createInitialThreads(language));

  // Keep seed greeting messages synchronized when switching language (TR <-> EN)
  useEffect(() => {
    const nextCopy = getPortfolioCopy(language);
    const seedTime = language === 'tr' ? 'Şimdi' : 'Now';
    setThreads((prev) =>
      prev.map((thread) => ({
        ...thread,
        messages: thread.messages.map((msg) => {
          if (msg.id === 'h1' || msg.id === 'r1') {
            return { ...msg, text: nextCopy.messagesContact.appMessages[0], time: seedTime };
          }
          if (msg.id === 'h2' || msg.id === 'r2') {
            return { ...msg, text: nextCopy.messagesContact.appMessages[1], time: seedTime };
          }
          return msg;
        }),
      }))
    );
  }, [language]);
  const [activeThreadId, setActiveThreadId] = useState<'huseyin' | 'collaboration'>('huseyin');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileView, setMobileView] = useState<'threads' | 'chat'>('chat');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [messageText, setMessageText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread.messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFallbackMailto(null);

    if (!messageText.trim()) return;

    if (name.trim().length < 2) {
      setFormError(
        language === 'tr'
          ? 'Lütfen adınızı girin (en az 2 karakter).'
          : 'Please enter your name (at least 2 characters).'
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setFormError(
        language === 'tr'
          ? 'Lütfen geçerli bir e-posta adresi girin (örn. ad@firma.com).'
          : 'Please provide a valid email address (e.g. name@domain.com).'
      );
      return;
    }

    const currentText = messageText.trim();
    const senderName = name.trim();
    const senderEmail = email.trim();
    const targetThreadId = activeThread.id;
    const directMailto = buildContactMailtoHref({
      name: senderName,
      email: senderEmail,
      message: currentText,
      channel: targetThreadId,
    });

    playMessageSentSound();
    const userMsgId = 'msg-' + Date.now();
    const newMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: currentText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sending',
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetThreadId ? { ...t, messages: [...t.messages, newMsg] } : t
      )
    );
    setMessageText('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: senderName,
          email: senderEmail,
          message: currentText,
          channel: targetThreadId,
        }),
      });

      const payload = await res.json().catch(() => ({}));

      if (res.ok && payload.success) {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === targetThreadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === userMsgId ? { ...m, status: 'delivered' } : m
                  ),
                }
              : t
          )
        );

        useNotificationStore.getState().pushNotification({
          title: language === 'tr' ? 'Mesaj İletildi' : 'Message Sent',
          message:
            language === 'tr'
              ? `${senderName}, mesajınız ${CONTACT_EMAIL} adresine iletildi.`
              : `${senderName}, your message was delivered to ${CONTACT_EMAIL}.`,
          appId: 'messages',
          targetAppId: 'messages',
        });

        setIsTyping(true);
        if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
        replyTimerRef.current = setTimeout(() => {
          setIsTyping(false);
          const autoReply: ChatMessage = {
            id: 'reply-' + Date.now(),
            sender: 'huseyin',
            text:
              language === 'tr'
                ? `Teşekkürler ${senderName}! Mesajın e-posta kutuma ulaştı, en kısa sürede ${senderEmail} üzerinden dönüş yapacağım. 👋 — Hüseyin`
                : `Thanks ${senderName}! Your message reached my inbox and I'll reply soon at ${senderEmail}. 👋 — Hüseyin`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setThreads((prev) =>
            prev.map((t) =>
              t.id === targetThreadId ? { ...t, messages: [...t.messages, autoReply] } : t
            )
          );
          replyTimerRef.current = null;
        }, 900);
      } else {
        const href = typeof payload.mailtoHref === 'string' ? payload.mailtoHref : directMailto;
        setThreads((prev) =>
          prev.map((t) =>
            t.id === targetThreadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === userMsgId ? { ...m, status: 'fallback', mailtoHref: href } : m
                  ),
                }
              : t
          )
        );
        setFallbackMailto(href);
        setFormError(
          language === 'tr'
            ? 'Sunucu üzerinden direkt gönderim şu an kapalı — aşağıdaki butonla e-posta uygulamanızdan tek tıkla gönderebilirsiniz.'
            : 'Direct server mail is currently unavailable — click below to send directly via your email app.'
        );
      }
    } catch {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
            ? {
                ...t,
                messages: t.messages.map((m) =>
                  m.id === userMsgId ? { ...m, status: 'fallback', mailtoHref: directMailto } : m
                ),
              }
            : t
        )
      );
      setFallbackMailto(directMailto);
      setFormError(
        language === 'tr'
          ? 'Bağlantı hatası oluştu — mesajınızı aşağıdaki doğrudan e-posta bağlantısıyla iletebilirsiniz.'
          : 'Network error — send your message directly using the email button below.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredThreads = threads.filter((t) => {
    const q = searchQuery.toLowerCase();
    return (
      t.nameTr.toLowerCase().includes(q) ||
      t.nameEn.toLowerCase().includes(q) ||
      t.roleTr.toLowerCase().includes(q) ||
      t.roleEn.toLowerCase().includes(q)
    );
  });

  const activeName = language === 'tr' ? activeThread.nameTr : activeThread.nameEn;
  const activeRole = language === 'tr' ? activeThread.roleTr : activeThread.roleEn;

  return (
    <div className="flex h-full w-full bg-white dark:bg-neutral-900 text-slate-800 dark:text-neutral-100 select-none overflow-hidden font-sans">
      {/* 1. Left Sidebar: Conversations */}
      <div
        className={`${
          mobileView === 'chat' ? 'hidden' : 'flex'
        } md:flex w-full md:w-60 shrink-0 bg-neutral-100/70 dark:bg-neutral-950/40 border-r border-black/5 dark:border-white/5 flex-col justify-between backdrop-blur-md`}
      >
        <div>
          <div className="p-3 border-b border-black/5 dark:border-white/5">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'tr' ? 'Sohbetlerde ara...' : 'Search conversations...'}
                className="w-full h-8 pl-8 pr-3 text-base sm:text-xs rounded-lg bg-black/5 dark:bg-white/10 text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#007AFF]/50"
              />
            </div>
          </div>

          <div className="p-2 flex flex-col gap-1">
            {filteredThreads.map((thread) => {
              const isSelected = thread.id === activeThread.id;
              const lastMessage = thread.messages[thread.messages.length - 1];
              const tName = language === 'tr' ? thread.nameTr : thread.nameEn;
              const tRole = language === 'tr' ? thread.roleTr : thread.roleEn;

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => {
                    setActiveThreadId(thread.id);
                    setMobileView('chat');
                  }}
                  className={`w-full p-2.5 rounded-xl text-left transition-colors flex items-center gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-[#007AFF] text-white shadow-sm'
                      : 'hover:bg-black/5 dark:hover:bg-white/5 text-slate-700 dark:text-neutral-200'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-bold text-xs text-white shadow-xs ${thread.avatarBg}`}
                  >
                    {thread.avatarText}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-semibold text-xs truncate ${
                          isSelected ? 'text-white' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {tName}
                      </span>
                      <span
                        className={`text-[10px] ${
                          isSelected ? 'text-white/80' : 'text-slate-400 dark:text-neutral-500'
                        }`}
                      >
                        {lastMessage ? lastMessage.time : ''}
                      </span>
                    </div>
                    <div
                      className={`text-[11px] truncate mt-0.5 ${
                        isSelected ? 'text-white/80' : 'text-slate-500 dark:text-neutral-400'
                      }`}
                    >
                      {lastMessage ? lastMessage.text : tRole}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-3 border-t border-black/5 dark:border-white/5 text-[11px] text-center text-slate-400 dark:text-neutral-500 flex items-center justify-center gap-1.5">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex items-center gap-1.5 text-slate-600 dark:text-neutral-300 hover:text-[#007AFF] transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#007AFF]" />
            <span className="truncate">{CONTACT_EMAIL}</span>
          </a>
        </div>
      </div>

      {/* 2. Right Pane: Chat Window & Input */}
      <div
        className={`${
          mobileView === 'threads' ? 'hidden' : 'flex'
        } md:flex flex-1 flex-col h-full overflow-hidden bg-neutral-50/30 dark:bg-neutral-900/40`}
      >
        <div className="h-12 px-3 sm:px-6 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-white/60 dark:bg-neutral-900/60 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileView('threads')}
              className="flex md:hidden items-center gap-1 text-[#007AFF] hover:underline font-semibold text-xs mr-1 cursor-pointer shrink-0"
            >
              <span>{language === 'tr' ? '‹ Sohbetler' : '‹ Chats'}</span>
            </button>
            <div
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0 ${activeThread.avatarBg}`}
            >
              {activeThread.avatarText}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                <span className="truncate">{activeName}</span>
                <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-normal shrink-0">
                  {language === 'tr' ? 'Projelere Açık' : 'Available for Projects'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 dark:text-neutral-500 truncate">
                {activeRole} · {CONTACT_EMAIL}
              </div>
            </div>
          </div>

          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="hidden sm:inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-[#007AFF]/15 text-slate-700 dark:text-neutral-200 transition-colors shrink-0"
          >
            <Mail className="w-3 h-3 text-[#007AFF]" />
            <span>{copy.messagesContact.cta}</span>
          </a>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-3 custom-scrollbar">
          {activeThread.messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-[#007AFF] text-white rounded-br-sm shadow-xs'
                      : 'bg-neutral-200/80 dark:bg-neutral-800 text-slate-800 dark:text-neutral-100 rounded-bl-sm border border-black/5 dark:border-white/5'
                  }`}
                >
                  {msg.text}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-neutral-500 mt-1 px-1">
                  <span>{msg.time}</span>
                  {isUser && msg.status === 'sending' && (
                    <>
                      <span>•</span>
                      <span className="text-slate-400 flex items-center gap-0.5">
                        <Loader2 className="w-2.5 h-2.5 animate-spin" />
                        <span>{language === 'tr' ? 'Gönderiliyor' : 'Sending'}</span>
                      </span>
                    </>
                  )}
                  {isUser && msg.status === 'delivered' && (
                    <>
                      <span>•</span>
                      <span className="text-[#007AFF] font-medium flex items-center gap-0.5">
                        <CheckCheck className="w-3 h-3" />
                        <span>{language === 'tr' ? 'İletildi' : 'Delivered'}</span>
                      </span>
                    </>
                  )}
                  {isUser && msg.status === 'fallback' && msg.mailtoHref && (
                    <>
                      <span>•</span>
                      <a
                        href={msg.mailtoHref}
                        className="text-amber-600 dark:text-amber-400 font-medium hover:underline inline-flex items-center gap-0.5"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                        <span>{language === 'tr' ? 'E-posta ile Gönder' : 'Send via Email'}</span>
                      </a>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-1.5 p-2 px-3 rounded-2xl bg-neutral-200/80 dark:bg-neutral-800 text-slate-500 dark:text-neutral-400 rounded-bl-sm w-fit border border-black/5 dark:border-white/5">
              <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-neutral-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-neutral-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 bg-slate-400 dark:bg-neutral-400 rounded-full animate-bounce" />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {formError && (
          <div className="mx-4 mb-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{formError}</span>
            </div>
            {fallbackMailto && (
              <a
                href={fallbackMailto}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#007AFF] hover:bg-[#007AFF]/90 text-white font-semibold text-[11px] shrink-0"
              >
                <Mail className="w-3 h-3" />
                <span>{language === 'tr' ? 'E-posta Uygulamasını Aç' : 'Open Email App'}</span>
              </a>
            )}
          </div>
        )}

        <form
          onSubmit={handleSendMessage}
          className="p-3 border-t border-black/5 dark:border-white/5 bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md flex flex-col gap-2 shrink-0"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <input
              type="text"
              placeholder={language === 'tr' ? 'Adınız (örn. Ece Yılmaz)' : 'Your Name (e.g. Alex Smith)'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-8 px-3 rounded-lg bg-black/5 dark:bg-white/10 text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#007AFF]/50 text-base sm:text-xs"
            />
            <input
              type="email"
              placeholder={language === 'tr' ? 'E-postanız (örn. ad@firma.com)' : 'Your Email (e.g. alex@company.com)'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-8 px-3 rounded-lg bg-black/5 dark:bg-white/10 text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#007AFF]/50 text-base sm:text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={
                  language === 'tr'
                    ? 'Mesajınızı veya proje detayını yazın...'
                    : 'Write your message or project inquiry...'
                }
                className="w-full h-9 pl-3.5 pr-4 rounded-full bg-black/5 dark:bg-white/10 text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#007AFF]/50 text-base sm:text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !messageText.trim()}
              aria-label={language === 'tr' ? 'Gönder' : 'Send'}
              className="w-9 h-9 rounded-full bg-[#007AFF] hover:bg-[#007AFF]/90 disabled:opacity-40 disabled:hover:bg-[#007AFF] text-white flex items-center justify-center transition-all shadow-sm shrink-0 cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
