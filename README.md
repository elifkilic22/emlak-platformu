# Emlak İlan Platformu

## 1. Proje Hakkında

Emlak İlan Platformu; satılık ve kiralık emlak ilanlarının görüntülenebildiği, aranabildiği, filtrelenebildiği ve kullanıcıların kendi ilanlarını oluşturabildiği web tabanlı bir uygulamadır.

Proje, WEB programlama dersi kapsamında geliştirilmiştir.

## 2. Kullanılan Teknolojiler

- React
- Vite
- Node.js
- Express.js
- PostgreSQL
- JavaScript
- HTML ve CSS
- Vitest
- React Testing Library

## 3. Proje Özellikleri

- Kullanıcı kayıt ve giriş sistemi
- JWT ile kimlik doğrulama
- Kullanıcı ve yönetici rolleri
- İlan ekleme, düzenleme ve silme
- İlan arama ve filtreleme
- Fiyata göre sıralama
- Sayfalama
- İlan fotoğrafı yükleme
- Fotoğraf galerisi
- İlan sahipliği ve yetki kontrolü
- PWA desteği
- Çevrimdışı ilan görüntüleme
- Otomatik arayüz testleri

## 4. Veritabanı

Proje PostgreSQL veritabanı kullanmaktadır.

Veritabanı adı: `emlak_platformu_utf8`

Veritabanında bulunan tablolar:

- `users`: Kullanıcı bilgileri
- `categories`: İlan kategorileri
- `listings`: Emlak ilanları
- `listing_images`: İlan fotoğrafları

Veritabanı şema dosyası:

`server/config/schema.sql`

Şema dosyasını uygulamak için:

```bash
psql -U postgres -d emlak_platformu_utf8 -f server/config/schema.sql
```

## 5. Kurulum ve Çalıştırma

### Gereksinimler

- Node.js
- npm
- PostgreSQL

### Backend

Projenin `server` klasörüne gidin:

```bash
cd server
npm install
```

`server/.env` dosyasını oluşturup veritabanı bağlantı bilgilerini ve JWT gizli anahtarını tanımlayın.

Ardından backend'i başlatın:

```bash
node index.js
```

### Frontend

Yeni bir terminal açıp `client` klasörüne gidin:

```bash
cd client
npm install
npm run dev
```

Uygulama Vite tarafından gösterilen yerel adreste açılır.

## 6. Test ve Derleme

Komutlar `client` klasöründe çalıştırılır.

Testleri çalıştırmak için:

```bash
npm test -- --run
```

Kod kontrolü:

```bash
npm run lint
```

Üretim derlemesi:

```bash
npm run build
```

## 7. Güvenlik

- Kullanıcı parolaları bcrypt ile hashlenir.
- Kimlik doğrulamada JWT kullanılır.
- Veritabanı sorgularında parametreli sorgular kullanılır.
- Gizli bilgiler `.env` dosyasında saklanır.
- İlan sahipliği ve yetki kontrolleri uygulanır.

## 8. Ekran Görüntüleri

Uygulamaya ait ekran görüntüleri `docs/screenshots` klasöründe bulunmaktadır.

### Ana Sayfa ve İlan Listesi
![İlan Listesi](docs/screenshots/01-ilan-listesi.png)

### Kullanıcı Girişi
![Giriş Ekranı](docs/screenshots/02-giris.png)

### İlan Ekleme
![İlan Ekleme](docs/screenshots/03-ilan-ekleme.png)

### Fotoğraf Galerisi
![Fotoğraf Galerisi](docs/screenshots/04-fotograf-galerisi.png)

### Çevrimdışı Kullanım
![Çevrimdışı Kullanım](docs/screenshots/05-cevrimdisi.png)

## 9. Yapay Zekâ Kullanımı

Projenin geliştirilmesi, kodların açıklanması ve hata ayıklama süreçlerinde yapay zekâ desteğinden yararlanılmıştır. Kodların test edilmesi ve proje üzerinde uygulanması geliştirme sürecinde gerçekleştirilmiştir.

## 10. Geliştirici

Web Programlama  dersi kapsamında eğitim amacıyla geliştirilmiştir.