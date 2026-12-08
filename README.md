# FitTrack

FitTrack, yürüyüş, koşu ve bisiklet aktivitelerini kaydetmek için geliştirilmiş React Native ve Expo uygulamasıdır. Günlük adım hedefi, GPS rota takibi, hareket sensörleri, aktivite geçmişi, istatistikler, rozetler ve günlük hatırlatıcılar sunar.

## Canlı bağlantılar

- **GitHub deposu:** https://github.com/Sqap85/fittrack
- **GitHub Pages uygulaması:** https://sqap85.github.io/fittrack/
- **Firestore Data ekranı:** https://console.firebase.google.com/project/fittrack-592f0/firestore/databases/-default-/data

## Özellikler

- E-posta/şifre ile kayıt, giriş, şifre sıfırlama ve çıkış
- Firebase Authentication ve kullanıcıya özel Cloud Firestore verileri
- Firebase yapılandırması yoksa cihazda saklanan yerel demo modu
- Günlük adım hedefi ve canlı dashboard özeti
- Yürüyüş, koşu ve bisiklet aktiviteleri
- Mobilde ön plan GPS rota takibi, mesafe ve hız hesaplama
- Pedometer, ivmeölçer ve jiroskop sensör ekranları
- Manuel adım, mesafe ve süre girişi
- Aktivite geçmişinde tür filtresi, düzenleme ve silme
- Günlük, haftalık ve aylık istatistikler
- Aktivite, hedef, mesafe, seri ve toplam kayıt rozetleri
- Günlük yerel hatırlatıcı bildirimleri

## Ekran görüntüleri

### Tüm ekranlar

<img src="docs/screenshots/tum-ekranlar-gizli.png" alt="FitTrack uygulamasının tüm ekranlarının kolajı; hesap bilgileri gizlenmiştir" width="620">

### Uygulama ekranları

| Aktivite ve rozet bildirimi | Aktivite |
|---|---|
| <img src="docs/screenshots/aktivite-badge-bildirimi.jpg" alt="Aktivite sırasında kazanılan rozet bildirimi" width="220"> | <img src="docs/screenshots/aktivite.jpg" alt="FitTrack aktivite ekranı" width="220"> |

| Aktivite geçmişi | Rozetler |
|---|---|
| <img src="docs/screenshots/gecmis.jpg" alt="FitTrack aktivite geçmişi ekranı" width="220"> | <img src="docs/screenshots/rozetler.jpg" alt="FitTrack rozet ekranı" width="220"> |

| Profil ve hedefler | Ana sayfa |
|---|---|
| <img src="docs/screenshots/profil-gizli.jpg" alt="FitTrack profil ve hedefler ekranı; kişisel bilgiler gizlenmiştir" width="220"> | <img src="docs/screenshots/ana-sayfa-gizli.jpg" alt="FitTrack ana sayfası; kullanıcı adı gizlenmiştir" width="220"> |

### Firestore Data

<img src="docs/screenshots/firestore-data.png" alt="Firestore users belgesi ve activities alt koleksiyonu" width="720">

Ekran görüntüsünde kullanıcıya ait UID, e-posta ve ad gizlenmiştir. Uygulama ekranlarındaki ad ve e-posta bilgileri de gizlilik için kapatılmıştır.

## Kurulum ve çalıştırma

```bash
npm ci
cp .env.example .env
npx expo start
```

`.env` dosyasına Firebase Web uygulama ayarlarını ekledikten sonra Expo'yu yeniden başlat. Fiziksel cihazda Expo Go'yu açıp QR kodu tara. GPS, harita ve sensörlerin tam kullanımı için mobil cihaz gerekir.

### Doğrulama

```bash
npm run check
npx expo export --platform web
```

## Firebase kurulumu

1. Firebase Console'da bir proje oluştur ve **Project settings > General > Your apps > Web app** bölümünden Web uygulaması ekle.
2. **Authentication > Sign-in method** altında **Email/Password** yöntemini etkinleştir.
3. **Firestore Database** oluştur.
4. [firestore.rules](firestore.rules) içeriğini Firestore **Rules** sekmesine yayımla.
5. Firebase Web uygulama yapılandırmasındaki değerleri `.env` dosyasındaki `EXPO_PUBLIC_FIREBASE_*` alanlarına gir.
6. GitHub Pages dağıtımı için aynı altı değeri GitHub deposunda **Settings > Secrets and variables > Actions** bölümüne repository secret olarak ekle. Ardından **Actions > Deploy Expo web app to GitHub Pages > Run workflow** çalıştır.

Kullanılan ortam değişkenleri `.env.example` içinde listelenmiştir. Firebase Web yapılandırması istemci uygulamasında kullanıldığı için derlenmiş web dosyalarında görülebilir; Firestore erişimini güvenli kurallar ile sınırla. Firebase service-account/private key değerlerini uygulamaya veya GitHub deposuna ekleme.

Firebase ayarları olmadan giriş ekranı yerel demo modunu gösterir. Demo verileri Firebase'e eşitlenmez. Android Expo Go bazı cihazlarda pedometer erişimi sunmayabilir; bu durumda manuel giriş kullanılabilir.

## GitHub Pages

Uygulama `main` dalına her gönderimde GitHub Actions ile web çıktısına dönüştürülüp yayımlanır. Dağıtım iş akışı: [.github/workflows/pages.yml](.github/workflows/pages.yml).

Pages sürümünde manuel aktivite kaydı ve Firebase Authentication/Firestore kullanılabilir. Web tarayıcısı GPS, native harita, pedometer ve yerel bildirim özelliklerini mobil uygulama ile aynı şekilde desteklemez; rota haritası yerine bilgilendirme alanı gösterilir.

## Firestore veri yapısı

```text
users/{uid}
users/{uid}/activities/{activityId}
users/{uid}/achievements/{badgeId}
```

Aktivite kayıtları aktivite türü, adım ve mesafe kaynakları, süre, mesafe, kalori, hız, tarih, kayıt anındaki hedef ve varsa rota segmentlerini içerir. Rozet belgeleri yinelenen kayıtları önlemek için işlem (transaction) ile oluşturulur.

## Proje yapısı

```text
app/                 Expo Router ekranları
components/          Ortak UI, hedef göstergesi ve rota haritası
config/firebase.js   Firebase yapılandırması ve oturum kalıcılığı
constants/           Tema ve rozet kuralları
context/             Kimlik doğrulama durumu
hooks/               Aktivite verileri ve canlı antrenman takibi
services/            Firestore ve yerel bildirim işlemleri
utils/               Mesafe, süre, kalori ve tarih hesapları
docs/screenshots/    README için gizlilik açısından düzenlenmiş ekranlar
firestore.rules      Kullanıcıya özel Firestore erişim kuralları
```
