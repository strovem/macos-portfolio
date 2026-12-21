import type { CopyLanguage, PortfolioCopyLocale } from './portfolioCopy';

interface SafariWork {
  id: string;
  discipline: 'advertising' | 'software' | 'music';
  title: string;
  role: string;
  description: string;
  tags: string[];
  date: string;
  italicTerms?: readonly string[];
  relatedTrackId?: string;
  links?: readonly { url: string; label: string }[];
  githubUrl?: string;
}

// Safari has its own selection. Finder and the audio library keep their own lists.
export function getSafariShowcase(
  language: CopyLanguage,
  finder: PortfolioCopyLocale['finder'],
  githubUrl: string,
) {
  const tr = language === 'tr';
  const heard = finder.projects.find((item) => item.id === 'medipol-heard');
  const projects: SafariWork[] = [
    {
      id: 'case-ugur',
      discipline: 'advertising',
      date: '2026',
      title: tr ? 'Uğur · Yeniden konumlandırma' : 'Uğur · Brand repositioning',
      role: tr ? 'Marka stratejisi' : 'Brand strategy',
      description: tr
        ? 'Uğur’un derin dondurucularıyla kazandığı güveni diğer beyaz eşya ürünlerine nasıl taşıyabiliriz? Bitirme projemizde ekibimle bu sorudan yola çıkarak marka için yeni bir konumlandırma ve iletişim stratejisi geliştiriyoruz.'
        : 'How can Uğur extend the trust it has earned with its deep freezers to its full range of home appliances? For our graduation project, my team and I are developing a new brand positioning and communications strategy around that question.',
      tags: tr ? ['Bitirme projesi', 'Marka iletişimi'] : ['Graduation project', 'Brand communications'],
    },
    {
      id: 'medipol-heard',
      discipline: 'music',
      date: heard?.date ?? '2023',
      title: 'HEARD · Medipol Bahçelievler',
      role: tr ? 'Müzik prodüksiyonu' : 'Music production',
      description: tr
        ? 'Medipol Bahçelievler Üniversite Hastanesi, HEARD adlı parçamı Bahçelievler Belediyesi Voleybol Takımı’nın sağlık kontrollerini konu alan Instagram videosunda kullandı.'
        : 'Medipol Bahçelievler University Hospital featured my track HEARD in an Instagram video about the Bahçelievler Municipality volleyball team’s routine check-ups.',
      tags: ['Instagram Reels'],
      relatedTrackId: heard?.relatedTrackId,
      links: heard?.externalUrl ? [{
        url: heard.externalUrl,
        label: heard.externalUrlLabel || (tr ? 'Instagram’da izle ↗' : 'Watch on Instagram ↗'),
      }] : [],
    },
    {
      id: 'case-robotready',
      discipline: 'software',
      date: '2026',
      title: 'RobotReady',
      role: tr ? 'Yapay zekâ ve haritalama' : 'AI and mapping',
      description: tr
        ? 'RobotReady’de sokak görüntülerinden yola çıkarak tekerlekli robotların hangi yollardan geçebileceğini tahmin etmeye çalışıyorum. Bu tahminleri harita üzerinde gösteren bir araç geliştiriyorum.'
        : 'Can a street photo tell us whether a wheeled robot could use a particular pavement? I’m building RobotReady to analyse street images and map where a robot might be able to pass.',
      tags: tr ? ['Görüntü analizi', 'Geliştirme aşamasında'] : ['Image analysis', 'In development'],
    },
    {
      id: 'case-excalibur',
      discipline: 'advertising',
      date: '2026',
      title: 'Casper Excalibur',
      role: tr ? 'Reklam müziği' : 'Advertising music',
      description: tr
        ? 'Casper Excalibur için hazırladığım jingle’da, markanın performans vurgusunu kısa bir müzik cümlesiyle anlatmak istedim. Ritmi öne çıkarmak için vurmalı sesleri elektronik melodilerle birleştirdim.'
        : 'In this jingle for Casper Excalibur, I wanted a short musical phrase to capture the brand’s emphasis on performance. I paired percussion with electronic melodies to put the rhythm up front.',
      tags: tr ? ['Jingle', 'Ses tasarımı'] : ['Jingle', 'Sound design'],
      relatedTrackId: 'track-excalibur',
    },
    {
      id: 'case-perde',
      discipline: 'music',
      date: '2025',
      title: 'Perde',
      role: tr ? 'Film · Set sesi' : 'Film · Location sound',
      description: tr
        ? '30 dakikalık Perde filminde sesçi olarak görev aldım. Stüdyoda müzik üretirken sesleri tek tek seçebiliyorum. Sette ise mekânın kendi sesi de kayda giriyor. Bu projede en çok ilgimi çeken, oyuncuların sesini net duyururken sahnenin doğal atmosferini korumaktı.'
        : 'I worked as the location sound recordist on Perde, a 30-minute film. In the studio, I get to choose each sound. On set, the location has a sound of its own. What interested me most was keeping the dialogue clear without losing the atmosphere of the space.',
      italicTerms: ['Perde'],
      links: [{
        url: 'https://www.instagram.com/perdefilm_/',
        label: tr ? 'Perde · Instagram’da gör ↗' : 'Perde · View on Instagram ↗',
      }],
      tags: tr ? ['Kısa film', '30 dakika'] : ['Short film', '30 minutes'],
    },
    {
      id: 'case-esik',
      discipline: 'music',
      date: '2026',
      title: 'Eşik',
      role: tr ? 'Dikey dizi · Set sesi' : 'Vertical series · Location sound',
      description: tr
        ? '9:16 formatında çekilen Eşik dizisinde sesçi olarak görev aldım. Dikey çekimlerde en çok dikkatimi çeken şey, sesin kadrajı nasıl genişletebildiğiydi. Bir ayak sesi, uzaktan gelen bir replik ya da kısa bir sessizlik, izleyiciye kameranın göstermediği bir hareketi bile hissettirebiliyor.'
        : 'I recorded location sound for Eşik, a vertical series shot in 9:16. The narrow frame leaves part of each scene out of sight. I was drawn to how a line of dialogue, a footstep or a brief silence could give viewers a sense of what was happening just off screen.',
      italicTerms: ['Eşik'],
      links: [{
        url: 'https://www.instagram.com/esikdizi/',
        label: tr ? 'Eşik · Instagram’da gör ↗' : 'Eşik · View on Instagram ↗',
      }],
      tags: tr ? ['Dizi', '9:16'] : ['Series', '9:16'],
    },
    {
      id: 'case-macos-portfolio',
      discipline: 'software',
      date: '2026',
      title: 'korumtas.com',
      role: tr ? 'Etkileşimli portföy' : 'Interactive portfolio',
      description: tr
        ? 'Bu siteyi bir bilgisayar masaüstü gibi tasarladım. Studio’da bir parça açabilir, müzik çalarken Notlar’a göz atıp Safari’de projelerimi inceleyebilirsin.'
        : 'I designed this portfolio as a desktop. Start a track in Studio, then browse my notes or explore projects in Safari while the music plays.',
      tags: ['Next.js', 'TypeScript', 'Web Audio'],
      githubUrl,
    },
  ];

  return {
    title: tr ? 'Projelerimden bir seçki' : 'Selected work',
    intro: tr
      ? 'Reklam, ses ve yazılım alanlarındaki yedi çalışmamı bir araya getirdim. HEARD’ı dinleyebilir, ardından Medipol’ün videoda parçayı nasıl kullandığını izleyebilirsin.'
      : 'Seven projects across advertising, sound and software. Listen to HEARD, then watch how Medipol used the track in its video.',
    projects,
  };
}
