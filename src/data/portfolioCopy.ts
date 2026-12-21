const CONTACT_EMAIL = 'korumtashuseyin@gmail.com';

export type CopyLanguage = 'tr' | 'en';

export interface SelectedProjectCopy {
  id: 'ugur' | 'robotready' | 'perde-esik' | 'medipol-heard';
  title: string;
  subtitle: string;
  category?: string;
  body: string;
  italicTerms?: readonly string[];
  discipline: 'advertising' | 'software' | 'music';
  tags: readonly string[];
  date: string;
  color: string;
  relatedTrackId?: string;
  externalUrl?: string;
  externalUrlLabel?: string;
}

export interface PortfolioCopyLocale {
  brand: string;
  shortDisciplines: string;
  desktopReadme: {
    heading: string;
    body: string;
    projectsAction: string;
    musicAction: string;
    aboutAction: string;
  };
  finder: {
    selectedProjectsTitle: string;
    projects: readonly SelectedProjectCopy[];
  };
  music: {
    title: string;
    body: string;
    cta: string;
  };
  notesAbout: {
    title: string;
    educationLabel: string;
    educationValue: string;
    paragraphs: readonly [string, string, string];
  };
  messagesContact: {
    title: string;
    body: string;
    cta: string;
    email: string;
  };
  seo: {
    title: string;
    description: string;
  };
}

export const PORTFOLIO_COPY: Record<CopyLanguage, PortfolioCopyLocale> = {
  tr: {
    brand: 'Hüseyin Korumtaş · korumtas.com',
    shortDisciplines: 'Reklamcılık · Müzik · Yazılım',
    desktopReadme: {
      heading: 'Merhaba, ben Hüseyin Korumtaş.',
      body: 'Reklam fikirleri geliştiriyor, elektronik müzik üretiyor ve yapay zekâ destekli yazılım projeleri üzerinde çalışıyorum.',
      projectsAction: 'Projelerimi incele',
      musicAction: 'Müziklerimi dinle',
      aboutAction: 'Hakkımda',
    },
    finder: {
      selectedProjectsTitle: 'Seçili projeler',
      projects: [
        {
          id: 'ugur',
          title: 'Uğur · Yeniden konumlandırma',
          subtitle: 'Marka stratejisi ve iletişim kampanyası · Üniversite bitirme projesi',
          body: 'Türkiye’de derin dondurucularıyla tanınan Uğur, soğutma alanında 70 yılı aşkın deneyime sahip. Bitirme projemizde Uğur’un bu alanda kazandığı güveni tüm ürün gruplarına taşımayı ve markayı çağdaş bir beyaz eşya markası olarak yeniden konumlandırmayı hedefliyoruz.',
          discipline: 'advertising',
          tags: ['Marka stratejisi', 'İletişim kampanyası', 'Bitirme projesi'],
          date: '2026',
          color: '#0284C7',
        },
        {
          id: 'robotready',
          title: 'RobotReady',
          subtitle: 'Yapay zekâ ve haritalama · Geliştirme aşamasında',
          body: 'Tekerlekli bir robot bu kaldırımdan geçebilir mi? RobotReady’de sokak görüntülerini analiz ederek robotların geçişine uygun yolları tahmin eden ve sonuçları haritada gösteren bir araç geliştiriyorum.',
          discipline: 'software',
          tags: ['Yapay zekâ', 'Haritalama', 'Geliştirme aşamasında'],
          date: '2026',
          color: '#10B981',
        },
        {
          id: 'perde-esik',
          title: 'Perde ve Eşik',
          subtitle: 'Film ve dizi · Set sesi',
          body: 'Perde adlı kısa filmde ve dikey formatta çekilen Eşik dizisinde sesçi olarak görev aldım.',
          italicTerms: ['Perde', 'Eşik'],
          discipline: 'music',
          tags: ['Film ve dizi', 'Set sesi'],
          date: '2026',
          color: '#F59E0B',
        },
        {
          id: 'medipol-heard',
          title: 'Medipol Bahçelievler Üniversite Hastanesi',
          subtitle: 'Müzik Prodüksiyonu · 2023 · HEARD',
          category: 'Müzik Prodüksiyonu',
          body: 'Medipol Bahçelievler Üniversite Hastanesi, Bahçelievler Belediyesi Voleybol Takımı’nın sağlık kontrollerini konu alan sosyal medya videosunda “HEARD” isimli müzik çalışmamı kullandı.',
          discipline: 'music',
          tags: ['Müzik Prodüksiyonu', '2023', 'HEARD'],
          date: '2023',
          color: '#D946EF',
          relatedTrackId: 'track-heard',
          externalUrl: 'https://www.instagram.com/reel/CwX5hKRNwUN/',
          externalUrlLabel: 'Instagram’da İzle ↗',
        },
      ],
    },
    music: {
      title: 'Müziklerim',
      body: 'Pandemi döneminde FL Studio ile müzik üretmeye başladım. Hip hop ve trap’ten house ve dubstep’e uzanan denemelerim beni elektronik müziğe yöneltti. Şu sıralar akustik enstrümanları elektronik altyapılarla nasıl bir araya getirebileceğimi merak ediyorum.',
      cta: 'Parçaları dinle',
    },
    notesAbout: {
      title: 'Hakkımda',
      educationLabel: 'Eğitim',
      educationValue: 'Anadolu Üniversitesi · Halkla İlişkiler ve Reklamcılık (Son sınıf)',
      paragraphs: [
        'Anadolu Üniversitesi Halkla İlişkiler ve Reklamcılık Bölümü’nde son sınıf öğrencisiyim. Reklamcılıkta en çok ilgimi çeken şey, birkaç saniyelik bir sahnenin nasıl yıllarca aklımızda kalabildiği.',
        'Bir fikri denemenin en sevdiğim yolu, ilk hâlini hızlıca ortaya çıkarmak. Bazen kısa bir melodiyle, bazen bir sahneyle, bazen de çalışan küçük bir prototiple başlıyorum.',
        'Boş zamanlarımda doğada vakit geçirmeyi seviyorum. Boks, kickboks ve MMA de uzun süre hayatımın bir parçası oldu.',
      ],
    },
    messagesContact: {
      title: 'İletişim',
      body: 'Birlikte çalışmak istediğin bir proje varsa bana kısaca fikrinden bahsedebilirsin.',
      cta: 'Bana yaz',
      email: CONTACT_EMAIL,
    },
    seo: {
      title: 'Hüseyin Korumtaş | Reklamcılık, müzik ve yazılım',
      description:
        'Hüseyin Korumtaş’ın reklam projelerini, set sesi çalışmalarını ve yazılım projelerini incele, elektronik müziklerini dinle.',
    },
  },
  en: {
    brand: 'Hüseyin Korumtaş · korumtas.com',
    shortDisciplines: 'Advertising · Music · Software',
    desktopReadme: {
      heading: 'Hi, I’m Hüseyin Korumtaş.',
      body: 'I develop ideas for ad campaigns, produce electronic music and build software that uses AI.',
      projectsAction: 'View my projects',
      musicAction: 'Listen to my music',
      aboutAction: 'About me',
    },
    finder: {
      selectedProjectsTitle: 'Selected projects',
      projects: [
        {
          id: 'ugur',
          title: 'Uğur · Brand repositioning',
          subtitle: 'Brand strategy and communications campaign · Graduation project',
          body: 'Uğur is best known in Türkiye for its deep freezers and has over 70 years of experience in refrigeration. For our graduation project, we’re developing a strategy to reposition Uğur as a modern home appliance brand, building on the trust it has earned in refrigeration.',
          discipline: 'advertising',
          tags: ['Brand strategy', 'Communications', 'Graduation project'],
          date: '2026',
          color: '#0284C7',
        },
        {
          id: 'robotready',
          title: 'RobotReady',
          subtitle: 'AI and mapping · In development',
          body: 'Could a wheeled robot navigate this pavement? I’m building a tool that analyses street-level images to estimate which routes a robot could take and displays the results on a map.',
          discipline: 'software',
          tags: ['AI', 'Mapping', 'In development'],
          date: '2026',
          color: '#10B981',
        },
        {
          id: 'perde-esik',
          title: 'Perde and Eşik',
          subtitle: 'Film and series · Location sound',
          body: 'I worked as the location sound recordist on the short film Perde and the vertical series Eşik.',
          italicTerms: ['Perde', 'Eşik'],
          discipline: 'music',
          tags: ['Film and series', 'Location sound'],
          date: '2026',
          color: '#F59E0B',
        },
        {
          id: 'medipol-heard',
          title: 'Medipol Bahçelievler University Hospital',
          subtitle: 'Music Production · 2023 · HEARD',
          category: 'Music Production',
          body: 'Medipol Bahçelievler University Hospital featured my track “HEARD” in a social media video covering the routine medical check-ups of the Bahçelievler Municipality Volleyball Team.',
          discipline: 'music',
          tags: ['Music Production', '2023', 'HEARD'],
          date: '2023',
          color: '#D946EF',
          relatedTrackId: 'track-heard',
          externalUrl: 'https://www.instagram.com/reel/CwX5hKRNwUN/',
          externalUrlLabel: 'Watch on Instagram ↗',
        },
      ],
    },
    music: {
      title: 'My music',
      body: 'I started producing music in FL Studio during the pandemic. I tried everything from hip hop and trap to house and dubstep before settling into electronic music. Lately, I’ve been curious about how acoustic instruments might fit into my electronic tracks.',
      cta: 'Listen to the tracks',
    },
    notesAbout: {
      title: 'About me',
      educationLabel: 'Education',
      educationValue: 'Anadolu University · Public Relations and Advertising (Final year)',
      paragraphs: [
        'I’m in my final year studying Public Relations and Advertising at Anadolu University. What fascinates me most about advertising is how a scene that lasts only a few seconds can stay with us for years.',
        'My favourite way to test an idea is to make a first version quickly. Sometimes that means a short melody, sometimes a scene and sometimes a working prototype.',
        'I like spending my free time outdoors. Boxing, kickboxing and MMA were also a big part of my life for a long time.',
      ],
    },
    messagesContact: {
      title: 'Contact',
      body: 'Have a project in mind? Send me a few lines about what you’d like to work on together.',
      cta: 'Get in touch',
      email: CONTACT_EMAIL,
    },
    seo: {
      title: 'Hüseyin Korumtaş | Advertising, music and software',
      description:
        'Explore Hüseyin Korumtaş’s advertising, location sound and software projects, and listen to his electronic music.',
    },
  },
};

export function getPortfolioCopy(language: CopyLanguage): PortfolioCopyLocale {
  return PORTFOLIO_COPY[language] || PORTFOLIO_COPY.tr;
}

export function splitTextWithItalicTerms(
  text: string,
  italicTerms?: readonly string[]
): Array<{ text: string; italic: boolean }> {
  if (!italicTerms || italicTerms.length === 0) {
    return [{ text, italic: false }];
  }

  const escaped = italicTerms
    .filter(Boolean)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) {
    return [{ text, italic: false }];
  }

  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(regex).filter((part) => part.length > 0);
  const termSet = new Set(italicTerms);

  return parts.map((part) => ({
    text: part,
    italic: termSet.has(part),
  }));
}
