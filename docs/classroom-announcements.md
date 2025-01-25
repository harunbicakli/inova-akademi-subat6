# Sınıf Duyuruları Modülü

## Genel Bakış
Sınıf duyuruları modülü, öğretmenlerin sınıflarındaki öğrencilere duyuru yapabilmesini ve bu duyuruların takibini sağlayan bir sistemdir.

## Özellikler
- Duyuru oluşturma, düzenleme ve silme
- Dosya ve link ekleme desteği
- Öğrenci okuma durumu takibi
- Detaylı görüntüleme ve filtreleme
- Responsive tasarım

## Teknik Detaylar

### Backend

#### Model Yapısı
- `ClassroomAnnouncement`: Duyuru ana modeli
  - İlişkiler: `belongsTo(Classroom)`, `belongsTo(User)`, `hasMany(Attachment)`, `hasMany(Reader)`
  - Özellikler: title, content, is_active, created_by

- `ClassroomAnnouncementAttachment`: Duyuru ekleri modeli
  - İlişkiler: `belongsTo(Announcement)`
  - Özellikler: type (file/image/link), title, path, mime_type, size
  - Yardımcı metodlar: `getUrl()`, `getDownloadUrlAttribute()`

#### Controller Yapısı
- `InstitutionClassroomAnnouncementController`
  - CRUD işlemleri
  - Dosya yükleme ve silme
  - Okuma durumu takibi
  - Lazy loading ile performans optimizasyonu

#### Dosya İşlemleri
- Dosyalar `classroom-announcements` dizininde saklanır
- Maksimum dosya boyutu: 5MB
- Desteklenen dosya tipleri:
  - Resimler (jpeg, png, gif)
  - PDF
  - Word (doc, docx)
  - Excel (xls, xlsx)

#### Güvenlik
- Dosya indirme işlemleri özel route üzerinden yapılır
- Sadece yetkili kullanıcılar erişebilir
- MIME type kontrolü
- Boyut kontrolü

### Frontend

#### Komponentler

##### AnnouncementsTab.jsx
- Grid yapısında duyuru kartları
- Her kartta:
  - Başlık
  - İçerik önizlemesi
  - Ek sayısı
  - Okuma sayısı
  - Aktiflik durumu
- Modal ile detay görüntüleme
- Dosya ve linkler için ayrı accordion panelleri

##### Show.jsx
- Detaylı duyuru görüntüleme
- Okuma durumu takibi
- Dosya indirme/link açma
- WhenVisible ile lazy loading

#### Tasarım
- PrimeReact komponentleri
- Tailwind CSS ile özelleştirme
- Responsive grid yapısı
- Dark mode desteği

#### Dosya İşlemleri
- Güvenli dosya indirme
- Link açma
- Dosya tiplerine göre ikonlar
- Boyut formatlaması

## Kullanılan Teknolojiler
- Laravel (Backend)
- React + Inertia.js (Frontend)
- PrimeReact (UI Komponentleri)
- Tailwind CSS (Styling)
- dayjs (Tarih formatlaması)

## Route Yapısı
```php
Route::prefix('{classroom}/announcements')->name('announcements.')->group(function () {
    Route::get('/', [InstitutionClassroomAnnouncementController::class, 'index'])->name('index');
    Route::get('/create', [InstitutionClassroomAnnouncementController::class, 'create'])->name('create');
    Route::post('/', [InstitutionClassroomAnnouncementController::class, 'store'])->name('store');
    Route::get('/{announcement}', [InstitutionClassroomAnnouncementController::class, 'show'])->name('show');
    Route::get('/{announcement}/edit', [InstitutionClassroomAnnouncementController::class, 'edit'])->name('edit');
    Route::put('/{announcement}', [InstitutionClassroomAnnouncementController::class, 'update'])->name('update');
    Route::delete('/{announcement}', [InstitutionClassroomAnnouncementController::class, 'destroy'])->name('destroy');
    Route::delete('/attachments/{attachment}', [InstitutionClassroomAnnouncementController::class, 'deleteAttachment'])->name('delete-attachment');
});
```

## Performans Optimizasyonları
1. Lazy Loading
   - Duyuru listesi lazy loading ile yüklenir
   - Okuma durumları ayrı bir lazy prop olarak gelir
   - WhenVisible komponenti ile görünür olduğunda yükleme

2. Dosya İşlemleri
   - Dosyalar stream edilerek indirilir
   - Önbellek kullanımı
   - Dosya boyutu kontrolü

3. Veritabanı
   - Eager loading ile ilişkiler yüklenir
   - withCount kullanımı
   - İndeksler ile sorgu optimizasyonu

## Güvenlik Önlemleri
1. Dosya Güvenliği
   - MIME type kontrolü
   - Boyut sınırlaması
   - Güvenli indirme
   - Yetkilendirme

2. Yetkilendirme
   - Role bazlı erişim
   - Middleware kontrolleri
   - Route koruması

3. Veri Doğrulama
   - Request validation
   - Sanitizasyon
   - XSS koruması 