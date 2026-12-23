# Veritabanı Yapısı

Proje PostgreSQL veritabanı kullanmaktadır. Veritabanı şeması `server/config/schema.sql` dosyasında tanımlanmıştır.

## 1. users (Kullanıcılar)

Kullanıcı hesaplarının bilgilerini saklar.

- `id`: Birincil anahtar.
- `full_name`: Kullanıcının adı ve soyadı.
- `email`: Benzersiz e-posta adresi.
- `password_hash`: Şifrelenmiş parola özeti.
- `role`: Kullanıcı rolü.
- `created_at`: Hesap oluşturulma tarihi.

## 2. categories (Kategoriler)

İlan kategorilerini saklar.

- `id`: Birincil anahtar.
- `name`: Kategori adı.

Başlangıç kategorileri: Satılık Konut, Kiralık Konut, Satılık Arsa ve İş Yeri.

## 3. listings (İlanlar)

Emlak ilanlarının bilgilerini saklar.

- `id`: Birincil anahtar.
- `user_id`: İlanı oluşturan kullanıcı.
- `category_id`: İlanın kategorisi.
- `title`: İlan başlığı.
- `description`: İlan açıklaması.
- `price`: İlan fiyatı.
- `city`: Şehir.
- `district`: İlçe.
- `area_sqm`: Metrekare bilgisi.
- `room_count`: Oda sayısı.
- `created_at`: İlan oluşturulma tarihi.

## 4. listing_images (İlan Fotoğrafları)

İlanlara ait fotoğraf dosyalarının yollarını saklar.

- `id`: Birincil anahtar.
- `listing_id`: Fotoğrafın bağlı olduğu ilan.
- `image_path`: Fotoğraf dosyasının yolu.
- `created_at`: Kayıt tarihi.

## Tablolar Arasındaki İlişkiler

- Bir kullanıcı birden fazla ilan oluşturabilir.
- Bir kategori birden fazla ilana ait olabilir.
- Bir ilana birden fazla fotoğraf eklenebilir.
- Kullanıcı silindiğinde ilan sahibine ait `user_id` alanı NULL olur.
- Bir ilan silindiğinde ona bağlı fotoğraf kayıtları CASCADE ile silinir.
