# Optik Form Yönetimi

## Genel Bakış
Optik form yönetimi modülü, FMT formatındaki optik form şablonlarının sisteme yüklenmesi, düzenlenmesi ve yönetilmesi için geliştirilmiş bir sistemdir.

## Özellikler

### Form Yükleme ve İşleme
- FMT dosyası yükleme ve doğrulama
- Otomatik alan tespiti ve sınıflandırma
  - Kimlik alanları
  - Kitapçık numarası
  - Ders alanları
  - Ad-Soyad alanları
- UTF-8 karakter desteği
- Koordinat sistemi (1'den başlayan indeksleme)

### Form Önizleme
- Dinamik ölçeklendirme (5x-30x zoom)
- Dark mode desteği
- Alan tipleri için renk kodlaması
- Koordinat gösterimi
- Alan detayları için tooltip
- Grid sistemi

### Ders Eşleştirme
- Ders alanlarının otomatik tespiti
- Dropdown ile kolay ders seçimi
- Toplu ders eşleştirme
- Eşleştirme doğrulama

### Form Yönetimi
- Form listeleme ve filtreleme
- Detaylı form görüntüleme
- Form düzenleme
- Form silme
- Erişim kontrolü (public/private)

## Teknik Detaylar

### FMT Dosya Yapısı
```
yl=60,xl=86,undefined,level,dataType,name,empty
ys=1,ye=1,xs=1,xe=11,undefined,D,0123456789,undefined,tc_no,empty
...
```

### Alan Tipleri
- `identity`: Kimlik numarası alanı
- `book_number`: Kitapçık numarası alanı
- `lesson`: Ders cevap alanı
- `name_surname`: Ad-Soyad alanı

### Veritabanı Yapısı
#### optical_papers tablosu
- id
- name
- original_name
- path
- paper_details (JSON)
- institution_id
- created_by
- is_active
- is_public
- timestamps

#### optical_paper_areas tablosu
- id
- optical_paper_id
- lesson_id
- y_start
- y_end
- x_start
- x_end
- x_length
- y_length
- total_length
- level
- position
- allowed_chars
- format
- name
- order
- timestamps

## Kullanıcı Arayüzü

### Form Listesi
- Filtreleme ve arama
- Sütun yönetimi
- Sayfalama
- Hızlı eylemler (düzenle, sil, görüntüle)

### Form Oluşturma
1. Form bilgileri girişi
   - Form adı
   - FMT dosyası
   - Erişim ayarı
2. Alan eşleştirme
   - Otomatik alan tespiti
   - Ders seçimi
3. Önizleme ve onay

### Form Düzenleme
- Form bilgileri güncelleme
- Ders eşleştirmelerini düzenleme
- Form önizleme

### Form Detay Sayfası
- Form bilgileri
- Alan listesi
- İstatistikler
- Form önizleme

## Güvenlik
- Rol tabanlı erişim kontrolü
- Form erişim kontrolü (public/private)
- Dosya yükleme validasyonu
- XSS koruması

## Bağımlılıklar
- PrimeReact UI bileşenleri
- Inertia.js
- Laravel backend
- Tailwind CSS 