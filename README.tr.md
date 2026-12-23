<div align="center">

<img src="docs/spin.webp" width="100%" alt="Sağa sola dönen krom sokak direği: sarı İstanbul Studio tabelası, içinde kırmızı tramvay görünen dışbükey ayna, trafik lambası, mavi ve beyaz yön tabelaları">

# Istanbul Signpost 3D

**Menüsü İstanbul'da bir sokak direği olan web sitesi.**

Kaydır, direk dönsün. Tabelaya tıkla, sayfanın içine düş.

[Çalıştır](#çalıştır) · [Direğin etrafında](#direğin-etrafında) · [Trafik lambaları](#trafik-lambaları) · [Nasıl çalışıyor](#nasıl-çalışıyor) · [Kendine uyarla](#kendine-uyarla) · [English](README.md)

</div>

Direkteki her tabela bir menü öğesi. Birine tıkladığında direk sana döner, kamera tabelaya dalar ve renkli bir perde seni öteki sayfaya geçirir.

Tabelaların arkasındaki sayfalar küçük birer fizik oyun alanı. Yukarıdan vapur, simit, çay bardağı, martı, jeton ve trafik lambası yağıyor. Tut, fırlat.

**Three.js**, **cannon-es** ve **GSAP** ile yapıldı. Trafik lambaları **Tripo**'da modellendi.

## Çalıştır

[Node.js](https://nodejs.org) 20 veya üstü gerekiyor.

```sh
git clone https://github.com/YildizDikme/istanbul-signpost-3d.git
cd istanbul-signpost-3d
npm ci
npm run dev -- --open
```

`npm run build` bitmiş siteyi `dist/` klasörüne yazar, her sayfa için ayrı bir HTML dosyası çıkarır. `npm run preview` onu açar.

## Direğin etrafında

<img src="docs/projects.jpg" width="100%" alt="Projeler sayfası: parlak mavi zeminde vapur, Galata Kulesi, çay bardağı, simit, jeton ve trafik lambası">

<p>
<img src="docs/mirror.jpg" width="49%" alt="İstiklal proje sayfası: koyu kırmızı zeminde, yuvarlak dışbükey sokak aynasında kırmızı tramvay">
<img src="docs/contact.jpg" width="49%" alt="İletişim sayfası: açık renk zeminde çay bardakları, simit, martı ve vapur jetonları">
</p>

| Tabela | Açtığı sayfa | İçinde ne var |
| --- | --- | --- |
| Mavi ok | `/projects/` | Fırlatılacak şeylerle dolu mavi bir Boğaz, ardından beş proje |
| Yuvarlak ayna | `/projects/istiklal/` ve dört sayfa daha | Proje fotoğrafı, gerçek bir sokak aynasındaki gibi bükülmüş |
| Lacivert plaka | `/about/` | Emaye sokak plakaları ve trafik lambalarıyla bir atölye |
| Beyaz yön tabelası | `/contact/` | Çay, simit ve jetonlarla bir iskele masası |

## Trafik lambaları

Fırlatabildiğin iki trafik lambası Tripo'dan çıktı. Hızlı yüklensinler diye glTF Transform ve Draco ile sıkıştırıldılar:

| Model | Boyut | Üçgen |
| --- | ---: | ---: |
| [`traffic-signal-opt.glb`](public/models/traffic-signal-opt.glb) | 28 KB | 8.838 |
| [`traffic-signal-v2-opt.glb`](public/models/traffic-signal-v2-opt.glb) | 86 KB | 9.201 |

Geri kalan her şey kodla çizildi: direk ve üstündeki lamba, vapur, tramvay, Galata Kulesi, hatta simidin susamı.

## Nasıl çalışıyor

- **Sayfa değil, direk dönüyor.** Kaydırmak bir açıyı değiştiriyor, direk o açıya yumuşakça yaklaşıyor. 60 Hz ekranda da 120 Hz ekranda da hızı aynı.
- **Ayna bir shader.** Bütün sahneyi ikinci kez çizmek yerine proje fotoğrafını büküyor.
- **Sen durunca o da duruyor.** Direkte hiçbir şey kıpırdamıyorsa yeni kare çizilmiyor.
- **Kendini ayarlıyor.** Kare hızı düşerse çizim çözünürlüğü kademe kademe iniyor.

Kare hızını, çizim çağrılarını ve üçgen sayısını görmek için adrese `?debug` ekle.

<details>
<summary><strong>Ne nerede</strong></summary>

```
src/
  main.js          siteyi başlatır
  homeScene.js     ana sayfadaki direk
  data/site.js     bütün yazılar, projeler ve bağlantılar
  core/            kaydırma, kamera, performans
  scene/           direk, tabelalar, ayna, trafik lambası, malzemeler
  physics/         fırlatılan nesneler ve Tripo modelleri
  pages/           sayfa geçişleri, perde, HTML şablonları, ayna shader'ı
  ui/              yükleme ekranı, menü, imleç
scripts/
  prerender.mjs    derlemeden sonra her sayfanın HTML dosyasını yazar
```

</details>

## Kendine uyarla

Bütün yazılar, projeler ve bağlantılar [`src/data/site.js`](src/data/site.js) içinde. Fotoğraflar `public/projects/` klasörüne giriyor.

İstanbul Studio gerçek bir stüdyo değil. Kendi sürümünü yayınlamadan önce `istanbulstudio.design` adresini, e-postayı ve sosyal medya bağlantılarını değiştir. Adres `index.html`, `public/robots.txt` ve `public/sitemap.xml` içinde de geçiyor.

## Teşekkür

Sokak direğini menü yapma fikri [Hiroto Sato'nun portfolyosundan](https://www.hirotos.com/) geliyor. Bu proje modeli, tabelaları ve koduyla ayrı bir çalışma.

Fotoğraflar [Unsplash](https://unsplash.com/license)'ten: [İstiklal](https://unsplash.com/photos/AyqNdGOA4Fg), Hafizul Hafiz · [Galata](https://unsplash.com/photos/kGvxFxWNSV4), Dan Cristian · [vapur](https://unsplash.com/photos/oq6pky8AJJQ), Zekeriya Sen · [Boğaz](https://unsplash.com/photos/xmZ7nuqK7kg), Meriç Dağlı · [simit](https://unsplash.com/photos/lCIPO1NTzh4), Youssef Mohamed.
