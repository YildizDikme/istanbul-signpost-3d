// Assumptions (placeholder: true — owner replaces with real identity and client work):
// - Studio name: İstanbul Studio
// - Contact email: merhaba@istanbulstudio.design
// - Social links: placeholder profile URLs
// - Five Istanbul creative-tech showcase case studies with Unsplash License photography (credited with source links).

export const SITE_URL = 'https://istanbulstudio.design';

export const SITE = {
  placeholder: true,
  name: 'İSTANBUL STUDIO',
  displayName: 'İstanbul Studio',
  role: 'CREATIVE DEVELOPER',
  tagline: 'İstanbul sokaklarından beslenen etkileşimli 3D, WebGL ve hareket tasarımı.',
  url: SITE_URL,
  locale: 'tr_TR',
  lang: 'tr',
  email: 'merhaba@istanbulstudio.design',
  coords: '41.0282° N, 28.9744° E',
  city: 'Beyoğlu, İstanbul',

  // 3D Pole signage copy
  signText: 'İSTANBUL STUDIO',
  marquee: 'PROJELER ARŞİVİ / PROJECTS / ',
  contactSign: { title: 'CONTACT', sub: 'İLETİŞİM' },
  aboutSign: { district: 'BEYOĞLU · İSTANBUL', street: 'HAKKIMDA SK.', small: 'ABOUT' },

  // Bottom bar metadata on Home
  info: [
    ['KONUM / BASE', 'BEYOĞLU, İSTANBUL'],
    ['ODAK / FOCUS', 'WEBGL · 3D FİZİK · HAREKET'],
    ['ARŞİV / INDEX', 'PORTFOLYO 2026'],
  ],

  socials: [
    { label: 'GitHub', href: 'https://github.com/istanbulstudio', placeholder: true },
    { label: 'Instagram', href: 'https://instagram.com/istanbulstudio', placeholder: true },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/istanbulstudio', placeholder: true },
    { label: 'YouTube', href: 'https://youtube.com/@istanbulstudio', placeholder: true },
  ],

  streetNames: [
    'İSTİKLAL CAD.',
    'GALİP DEDE CAD.',
    'SERDAR-I EKREM SK.',
    'YÜKSEK KALDIRIM',
    'KAMONDO MERDİVENİ',
    'BOĞAZKESEN CAD.',
    'ÇUKURCUMA CAD.',
    'KUMBARACI YOKUŞU',
    'ASMALI MESCİT SK.',
    'TÜNEL MEYDANI',
  ],

  seo: {
    home: {
      title: 'İstanbul Studio | Creative Developer & 3D WebGL Portfolyo',
      description:
        'İstanbul sokak direği, Three.js, GLSL shader ve 3D fizik sahneleriyle kurulmuş etkileşimli creative developer portfolyosu.',
    },
    projects: {
      title: 'Projeler | İstanbul Studio',
      description:
        'İstiklal tramvayı, Galata, Boğaz vapuru, Ortaköy ve simit tezgâhından ilham alan beş etkileşimli WebGL ve 3D fizik çalışması.',
    },
    about: {
      title: 'Hakkımda | İstanbul Studio',
      description:
        'Beyoğlu merkezli bağımsız creative developer. Three.js, cannon-es 3D fizik, özel GLSL shader ve hızlı web deneyimleri.',
    },
    contact: {
      title: 'İletişim | İstanbul Studio',
      description:
        'Yeni WebGL, 3D etkileşim veya yaratıcı geliştirme projeleri için Beyoğlu atölyesinden doğrudan iletişime geçin.',
    },
    notFound: {
      title: '404 Çıkmaz Sokak | İstanbul Studio',
      description:
        'Aradığınız sayfa İstanbul sokaklarında bulunamadı. Ana sokak direğine veya projeler arşivine dönebilirsiniz.',
    },
  },

  pages: {
    home: {
      summaryHeading: 'Şehrin tabelalarından açılan 3D dünyalar',
      summaryBody:
        'İstanbul Studio, WebGL, Three.js ve gerçek zamanlı 3D fizik motorlarıyla dokunsal web deneyimleri üretir. Ana sahnedeki sokak direğini döndürerek projelere, atölye notlarına ve iletişim iskelesine ulaşabilirsiniz.',
    },
    projects: {
      label: 'PROJELER / ARCHIVE',
      title: 'Kod, ışık ve İstanbul sokaklarıyla kurulmuş beş etkileşimli dünya.',
      lead:
        'Aşağıdaki Boğaz iskelesinde vapur, martı, çay bardağı, simit, tramvay ve 3D trafik sinyalini tutup fırlatabilir, ardından her vaka çalışmasının teknik mimarisini inceleyebilirsiniz.',
      physicsTitle: 'Boğaz İskelesi: 3D Fizik Sahnesi',
      physicsHint: 'Nesneleri tut ve fırlat, boşluğa dokunarak yenisini bırak.',
    },
    about: {
      label: 'HAKKIMDA / HAKKIMDA SK. NO: 34',
      title: 'İstanbul sokaklarının dokusunu 60 fps web deneyimlerine çeviren bağımsız bir creative developer.',
      lead:
        'Beyoğlu atölyesinde tasarım stüdyoları, kültür kurumları ve ürün ekipleri için WebGL sahneleri, 3D fizik sistemleri ve sinematik sayfa geçişleri geliştiriyorum.',
      paragraphs: [
        'Her proje sokaktan alınan somut bir gözlemle başlar: dışbükey bir trafik aynasının köşeyi nasıl büktüğü, emaye bir Beyoğlu plakasının ışığı nasıl kırdığı ya da vapur güvertesinde çay bardağının hafifçe kayması.',
        'Teknik tarafta görsel etkiyi hiçbir zaman hızın önüne koymam. Draco sıkıştırmalı 3D modeller, tek saatli GSAP akışı, görünmeyeni çizmeyen GPU sahneleri ve klavye ile hareket azaltma uyumu her işin temel parçasıdır.',
      ],
      physicsTitle: 'Beyoğlu Atölyesi: 3D Tezgâh',
      physicsHint: 'Sokak plakalarını, 3D trafik sinyalini ve çay bardağını sürükleyip çarpıştır.',
      capabilities: [
        { name: 'Etkileşimli 3D & WebGL', detail: 'Three.js sahne mimarisi, özel GLSL parçacık ve lens shaderları, Draco ve KTX2 model optimizasyonu.' },
        { name: 'Gerçek Zamanlı 3D Fizik', detail: 'cannon-es rijit gövde simülasyonları, dokunsal tutma ve fırlatma etkileşimleri, uyku optimizasyonu.' },
        { name: 'Hareket & Geçiş Koreografisi', detail: 'GSAP zaman çizelgeleri, sayfa yenilemesiz perde geçişleri, tipografi maskeleri ve 60 fps mobil performans.' },
        { name: 'Erişilebilir Ön Yüz Mimarisi', detail: 'Semantik HTML, tam klavye navigasyonu, AA kontrast, hareket azaltma desteği ve teknik SEO.' },
      ],
      meta: [
        ['STÜDYO', 'İstanbul Studio'],
        ['ROL', 'Creative Developer'],
        ['KONUM', 'Beyoğlu, İstanbul (GMT+3)'],
        ['TEKNOLOJİ', 'Three.js, GLSL, cannon-es, GSAP'],
      ],
      stats: [
        { value: 5, suffix: '', label: 'Etkileşimli vaka çalışması' },
        { value: 34, suffix: '', label: 'İstanbul plaka kodu' },
        { value: 60, suffix: ' fps', label: 'Masaüstü ve mobil hedefi' },
      ],
      colophon:
        'Tipografi: Archivo, Anton ve Inter. 3D motor: Three.js ve cannon-es. Fotoğraflar: Unsplash License kapsamında özgürce kullanılmış ve her vaka çalışmasında fotoğrafçısına bağlanmıştır.',
    },
    contact: {
      label: 'İLETİŞİM / VAPUR İSKELESİ',
      title: 'Bir çay içelim, birlikte akılda kalan bir sahne kuralım.',
      sub: 'Yeni projeler, ajans iş birlikleri ve WebGL danışmanlığı için kapı açık.',
      physicsTitle: 'İskele Çay Masası: 3D Fizik',
      physicsHint: 'İnce belli çay bardaklarını, vapur jetonlarını ve simitleri fırlat ya da masaya yeni çay bırak.',
      availability: '2026 Q2 ve Q3 dönemleri için seçili projelere açık.',
    },
  },

  projects: [
    {
      slug: 'istiklal',
      placeholder: true,
      title: 'İSTİKLAL',
      sub: 'Taksim ve Tünel hattı',
      client: 'Beyoğlu Kültür Arşivi (Konsept)',
      year: '2026',
      role: ['WebGL Shader', '3D Fizik', 'Sanat Yönetimi'],
      place: 'Beyoğlu',
      coords: '41.0336° N, 28.9779° E',
      image: '/projects/istiklal.jpg',
      imageSm: '/projects/istiklal-sm.jpg',
      imgW: 960,
      imgH: 640,
      alt: 'İstiklal Caddesinde kalabalık arasında ilerleyen kırmızı nostaljik Taksim Tünel tramvayı',
      mirrorFocus: [0.5, 0.5],
      color: '#7d161b',
      ink: '#fff2e6',
      accent: '#f6dc35',
      summary: 'İstiklal Caddesindeki kırmızı tramvayı dışbükey ayna optiği ve 3D sokak fiziğiyle anlatan etkileşimli şehir arşivi.',
      description:
        'Taksim ile Tünel arasında gidip gelen nostaljik tramvay, caddenin ritmi ve üstten sarkan flamalar. Şehrin en tanınan kırmızısını tek bir optik yüzeye taşıdık.',
      story: [
        {
          heading: 'Bağlam',
          text: 'İstiklal Caddesi her saat farklı bir yoğunluğa sahiptir. Klasik bir fotoğraf galerisi bu kalabalığın derinliğini ve sokak köşelerindeki aynaların yarattığı beklenmedik kadrajları aktaramıyordu.',
        },
        {
          heading: 'Fikir',
          text: 'Tüm projeyi caddenin dar köşelerinde duran dışbükey trafik aynasının içinden izlettik. İmleç hareketi yüzeyde su halkaları ve hafif kromatik sapma üretirken, alttaki 3D tezgâh ziyaretçiye tramvay ve Beyoğlu sokak plakalarıyla oynama imkânı verir.',
        },
        {
          heading: 'Zanaat',
          text: 'Dışbükey lens tek bir tam ekran fragment shader içinde 16 sönümlü dalga paketiyle çalışır. Alt bölümdeki cannon-es 3D sahnesinde kırmızı tramvay, Draco sıkıştırmalı trafik sinyali ve emaye sokak plakaları uyku optimizasyonuyla 60 fps akıcı kalır.',
        },
        {
          heading: 'Çıktı',
          text: 'Hem masaüstünde hem mobilde 60 fps akıcı çalışan, klavye ve hareket azaltma tercihlerine eksiksiz uyum sağlayan dokunsal bir şehir hikâyesi ortaya çıktı.',
        },
      ],
      frames: [
        { pos: [0.48, 0.24], zoom: 1.24, caption: 'Taksim Tünel hat tabelası ve üst flama dokusu.' },
        { pos: [0.78, 0.36], zoom: 1.2, caption: 'Cephe balkonları ve gün ışığı kontrastı.' },
        { pos: [0.22, 0.64], zoom: 1.18, caption: 'Kırmızı sac gövde ve cadde yansımaları.' },
      ],
      physicsPreset: 'istiklal',
      physicsTitle: 'İstiklal Tezgâhı: 3D Tramvay & Sokak Plakaları',
      tags: ['TRAMVAY', 'TAKSİM', 'BEYOĞLU', 'SİNYAL'],
      photo: { by: 'Hafizul Hafiz', url: 'https://unsplash.com/photos/AyqNdGOA4Fg' },
      seoDescription:
        'İstiklal Caddesi kırmızı tramvayından ilham alan dışbükey WebGL ayna shaderı ve cannon-es 3D fizik vaka çalışması.',
    },
    {
      slug: 'galata',
      placeholder: true,
      title: 'GALATA',
      sub: 'Kuleye çıkan dar yokuş',
      client: 'Galata Mimari Yürüyüşü (Konsept)',
      year: '2026',
      role: ['3D Modelleme', 'GLSL Işık', 'Etkileşim'],
      place: 'Galata, Beyoğlu',
      coords: '41.0256° N, 28.9742° E',
      image: '/projects/galata.jpg',
      imageSm: '/projects/galata-sm.jpg',
      imgW: 720,
      imgH: 960,
      alt: 'Pastel cepheli dar bir Galata sokağının sonunda yükselen tarihi Galata Kulesi',
      mirrorFocus: [0.5, 0.42],
      color: '#1e3029',
      ink: '#ffe4df',
      accent: '#f6dc35',
      summary: 'Dar Beyoğlu yokuşlarının sonunda beliren Galata Kulesi için kademeli paralaks ve 3D taş kule fiziği.',
      description:
        'Pastel cepheli dar bir sokağın sonunda yükselen Galata Kulesi. Balkonlar, elektrik telleri ve köşe tabelaları arasından kule her adımda yeni bir açı verir.',
      story: [
        {
          heading: 'Bağlam',
          text: 'Galata çevresindeki sokaklar dikey ölçeğiyle tanınır. Ziyaretçi yukarı baktıkça cephe renkleri, taş kemerler ve kulenin konik çatısı katman katman açılır.',
        },
        {
          heading: 'Fikir',
          text: 'Dikey sokak perspektifini üç yakın plan kırpma şeridine ve dokunsal bir 3D minyatür Galata masasına böldük. Kullanıcı kuleyi, martıları ve sokak plakalarını eline alıp fırlatarak ölçek hissini deneyimler.',
        },
        {
          heading: 'Zanaat',
          text: 'Minyatür Galata Kulesi prosedürel taş silindir, gözlem balkonu ve konik çatı geometrisiyle tek grupta birleştirildi. Gölgeler ve sıcak İstanbul gün ışığı PMREM ortamıyla harmanlandı.',
        },
        {
          heading: 'Çıktı',
          text: 'Düşük dosya boyutuyla yüksek derinlik veren, mobilde parmakla rahatça oynanan bir mimari vitrin elde edildi.',
        },
      ],
      frames: [
        { pos: [0.53, 0.22], zoom: 1.22, caption: 'Konik çatı ve gökyüzüne karşı kule silueti.' },
        { pos: [0.52, 0.46], zoom: 1.18, caption: 'Taş kemerli seyir balkonu detayı.' },
        { pos: [0.28, 0.78], zoom: 1.16, caption: 'Pastel apartman cepheleri ve sokak yokuşu.' },
      ],
      physicsPreset: 'galata',
      physicsTitle: 'Galata Yokuşu: 3D Kule, Martı & Sokak Plakaları',
      tags: ['KULE', 'YOKUŞ', 'MARTI', 'BEYOĞLU'],
      photo: { by: 'Dan Cristian', url: 'https://unsplash.com/photos/kGvxFxWNSV4' },
      seoDescription:
        'Galata Kulesi ve dar Beyoğlu yokuşlarından beslenen 3D taş kule fiziği ve WebGL lens vaka çalışması.',
    },
    {
      slug: 'vapur',
      placeholder: true,
      title: 'VAPUR',
      sub: 'Sisli Boğaz sabahı',
      client: 'Şehir Hatları Deniz Günlüğü (Konsept)',
      year: '2025',
      role: ['3D Fizik', 'Atmosfer', 'Ön Yüz'],
      place: 'Tarihi Yarımada',
      coords: '41.0150° N, 28.9810° E',
      image: '/projects/vapur.jpg',
      imageSm: '/projects/vapur-sm.jpg',
      imgW: 720,
      imgH: 960,
      alt: 'Tarihi Yarımada silueti önünde sisli sabah sularında ilerleyen İstanbul vapuru',
      mirrorFocus: [0.5, 0.5],
      color: '#332c23',
      ink: '#f7e6c4',
      accent: '#f6dc35',
      summary: 'Sabah sisinde Tarihi Yarımada önünden geçen vapuru, martıları ve ince belli çayı bir araya getiren 3D deniz sahnesi.',
      description:
        'Tarihi yarımadanın kubbe ve minare silueti önünde ilerleyen beyaz gövdeli bir vapur. Sisli sabah ışığı suyun üzerinde sakin bir ritim kurar.',
      story: [
        {
          heading: 'Bağlam',
          text: 'Karaköy ile Kadıköy arasındaki yirmi dakikalık geçiş, İstanbulda zamanın yavaşladığı nadir anlardandır. Martılar, sarı baca ve elde ısınan çay bardağı bu ritmin değişmez parçalarıdır.',
        },
        {
          heading: 'Fikir',
          text: 'Sayfayı yumuşak bir sabah sisi paletiyle kurduk ve 3D fizik sahnesine su kaldırma darbesi ekledik. Ziyaretçi dalga gönderdiğinde vapur, martılar ve çay bardakları hep birlikte sallanıp yeniden oturur.',
        },
        {
          heading: 'Zanaat',
          text: 'Vapur gövdesi çift güverte, sarı baca ve can simitleriyle prosedürel olarak modellendi. cannon-es rijit gövde fiziği ile dalga dürtüsü her kare 16 ms bütçesinin altında hesaplanır.',
        },
        {
          heading: 'Çıktı',
          text: 'Atmosferik fotoğrafçılık ile oyunbaz 3D deniz fiziğini dengeleyen akıcı bir vaka çalışması.',
        },
      ],
      frames: [
        { pos: [0.44, 0.42], zoom: 1.22, caption: 'Sis perdesi ardında Tarihi Yarımada kubbeleri.' },
        { pos: [0.7, 0.38], zoom: 1.18, caption: 'Sabah ışığında minare ve kıyı ufku.' },
        { pos: [0.55, 0.68], zoom: 1.2, caption: 'Vapurun beyaz gövdesi ve sakin deniz yüzeyi.' },
      ],
      physicsPreset: 'vapur',
      physicsTitle: 'Güverte Tezgâhı: 3D Vapur, Martı, Çay & Jeton',
      tags: ['VAPUR', 'MARTI', 'ÇAY', 'SİS'],
      photo: { by: 'Zekeriya Sen', url: 'https://unsplash.com/photos/oq6pky8AJJQ' },
      seoDescription:
        'İstanbul Şehir Hatları vapuru, martı ve ince belli çay ile kurulmuş Three.js ve cannon-es 3D fizik vaka çalışması.',
    },
    {
      slug: 'bogaz',
      placeholder: true,
      title: 'BOĞAZ',
      sub: 'Ortaköy ve köprü ışığı',
      client: 'Boğaz Işık Atlası (Konsept)',
      year: '2025',
      role: ['Shader', '3D Sahne', 'Tipografi'],
      place: 'Ortaköy, Beşiktaş',
      coords: '41.0473° N, 29.0270° E',
      image: '/projects/bogaz.jpg',
      imageSm: '/projects/bogaz-sm.jpg',
      imgW: 640,
      imgH: 960,
      alt: 'Gün batımında Ortaköy Camii, Boğaz Köprüsü ve suya düşen sıcak yansımalar',
      mirrorFocus: [0.5, 0.4],
      color: '#0d3c45',
      ink: '#ffe0bd',
      accent: '#f6dc35',
      summary: 'Ortaköy kıyısında gün batımı yansımalarını köprü geometrisi ve etkileşimli su halkalarıyla birleştiren sahne.',
      description:
        'Ortaköy Camii, arkasında asma köprü kuleleri ve durgun suya düşen turuncu akşam ışığı. Boğazda her yapı suda ikinci kez çizilir.',
      story: [
        {
          heading: 'Bağlam',
          text: 'Boğaz hattı iki kıta arasındaki gerilimi ve akşam ışığının suyla kurduğu simetriyi taşır. Renk paleti gün batımının kehribar tonuyla derin deniz yeşilini birleştirir.',
        },
        {
          heading: 'Fikir',
          text: 'Dışbükey aynadaki su dalgası shaderını gün batımı yansımasıyla eşleştirdik; 3D fizik masasına minyatür Boğaz köprüsü pilonu, vapur ve martılar yerleştirdik.',
        },
        {
          heading: 'Zanaat',
          text: 'Yüksek kontrastlı deniz yeşili arka plan üzerinde açık kehribar tipografi AA kontrastın çok üzerinde okunur. Tüm 3D objeler görünür alandan çıktığında GPU döngüsünü durdurur.',
        },
        {
          heading: 'Çıktı',
          text: 'Renk ve ışık geçişlerini merkeze alan, düşük bellek tüketimli bir görsel inceleme.',
        },
      ],
      frames: [
        { pos: [0.32, 0.3], zoom: 1.22, caption: 'Ortaköy Camii kubbe ve minare hatları.' },
        { pos: [0.72, 0.46], zoom: 1.24, caption: 'Boğaz Köprüsü kuleleri ve akşam kızıllığı.' },
        { pos: [0.42, 0.82], zoom: 1.18, caption: 'Durgun su yüzeyindeki sıcak renk kırılmaları.' },
      ],
      physicsPreset: 'bogaz',
      physicsTitle: 'Ortaköy Kıyısı: 3D Köprü Pilonu, Vapur & Martı',
      tags: ['KÖPRÜ', 'ORTAKÖY', 'VAPUR', 'YANSIMA'],
      photo: { by: 'Meriç Dağlı', url: 'https://unsplash.com/photos/xmZ7nuqK7kg' },
      seoDescription:
        'Ortaköy ve Boğaz Köprüsü ışığından ilham alan su halkası shaderı ve 3D köprü pilonu fizik çalışması.',
    },
    {
      slug: 'simit',
      placeholder: true,
      title: 'SİMİT',
      sub: 'Köşe başı sabah tezgâhı',
      client: 'İstanbul Sokak Lezzetleri (Konsept)',
      year: '2025',
      role: ['Prosedürel 3D', 'Fizik', 'Mikro Etkileşim'],
      place: 'Karaköy, İstanbul',
      coords: '41.0226° N, 28.9765° E',
      image: '/projects/simit.jpg',
      imageSm: '/projects/simit-sm.jpg',
      imgW: 768,
      imgH: 960,
      alt: 'Camlı kırmızı İstanbul simit arabasında sıra sıra dizilmiş susamlı simitler',
      mirrorFocus: [0.5, 0.5],
      color: '#2c170f',
      ink: '#ffddb3',
      accent: '#f6dc35',
      summary: 'Kırmızı simit arabasının sıcak susam dokusunu, ince belli çayı ve dokunsal 3D fırlatma fiziğini kutlayan çalışma.',
      description:
        'Camın arkasında sıra sıra dizili çıtır simitler ve her köşe başında taze demlenen çay. İstanbul sabahının en tanıdık ikilisi.',
      story: [
        {
          heading: 'Bağlam',
          text: 'Kırmızı camlı simit arabası, sarı trafik lambası ve mavi sokak plakası kadar güçlü bir İstanbul simgesidir. Bu projede şehrin en gündelik nesnesini ana karakter yaptık.',
        },
        {
          heading: 'Fikir',
          text: 'Örgülü susam dokulu 3D simitler, yakut kırmızısı çay bardakları ve pirinç jetonlarla dolu sıcak bir sabah tezgâhı kurduk. Ziyaretçi simitleri üst üste dizebilir ya da tek tıkla havaya fırlatabilir.',
        },
        {
          heading: 'Zanaat',
          text: 'Simit geometrisi prosedürel örgü kıvrımı ve tuvalde üretilmiş kavrulmuş susam bump haritasıyla sıfır harici doku indirerek render edilir. Çay bardağı MeshPhysicalMaterial cam parlaklığı kullanır.',
        },
        {
          heading: 'Çıktı',
          text: 'Hafif, neşeli ve anında anlaşılır bir dokunsal marka hikâyesi.',
        },
      ],
      frames: [
        { pos: [0.55, 0.3], zoom: 1.22, caption: 'Kırmızı simit arabasının üst cam çerçevesi.' },
        { pos: [0.56, 0.46], zoom: 1.24, caption: 'Sıra sıra dizilmiş susamlı simit halkaları.' },
        { pos: [0.74, 0.72], zoom: 1.18, caption: 'Sokak tezgâhı ve sabah gölgeleri.' },
      ],
      physicsPreset: 'simit',
      physicsTitle: 'Sabah Tezgâhı: 3D Simit, İnce Belli Çay & Trafik Sinyali',
      tags: ['SİMİT', 'ÇAY', 'SUSAM', 'KARAKÖY'],
      photo: { by: 'Youssef Mohamed', url: 'https://unsplash.com/photos/lCIPO1NTzh4' },
      seoDescription:
        'İstanbul simit arabası ve ince belli çay bardağından esinlenen prosedürel Three.js ve cannon-es 3D fizik sahnesi.',
    },
  ],
};

export function getProject(slug) {
  return SITE.projects.find((p) => p.slug === slug) || null;
}

export function getProjectIndex(slug) {
  return SITE.projects.findIndex((p) => p.slug === slug);
}
