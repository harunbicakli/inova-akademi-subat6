# Ders Programı ve Müfredat Sistemi - Yol Haritası

## 1. Model Yapıları

### 1.1 Mevcut Modeller ve Güncellemeler
- [x] `Institution` modeli - Yeni ilişkilerin eklenmesi
  ```php
  public function classroomSchedules() {
      return $this->hasMany(InstitutionClassroomSchedule::class);
  }
  ```

- [x] `InstitutionClassroom` modeli - Yeni ilişkilerin eklenmesi
  ```php
  public function schedules() {
      return $this->hasMany(InstitutionClassroomSchedule::class, 'classroom_id');
  }
  ```

- [x] `Teacher` modeli - Branch kontrolü için accessor
  ```php
  public function canTeachLesson($lessonId) {
      return in_array($lessonId, $this->branch);
  }
  ```

### 1.2 Yeni Oluşturulacak Modeller
- [x] `InstitutionClassroomSchedule`
- [x] `InstitutionClassroomScheduleSlot`
- [x] `InstitutionClassroomCurriculum`
- [x] `InstitutionClassroomCurriculumTopic`

## 2. Controller Yapıları

### 2.1 Yeni Controller'lar
- [x] `InstitutionClassroomScheduleController`
  - index, create, store, show, edit, update, destroy
- [x] `InstitutionClassroomScheduleSlotController`
  - store, update, destroy
- [x] `InstitutionClassroomCurriculumController`
  - index, store, update, copyCurriculums
- [x] `InstitutionClassroomCurriculumTopicController`
  - store, update

### 2.2 Mevcut Controller'larda Güncellemeler
- [ ] `InstitutionClassroomController`
  - schedule metodu eklenmesi
  - curriculum metodu eklenmesi

## 3. Route Tanımlamaları (web.php)

```php
// Sınıf Ders Programı
Route::prefix('institutions/{institution}/classrooms/{classroom}')->name('institutions.classrooms.')->group(function () {
    Route::resource('schedules', InstitutionClassroomScheduleController::class);
    Route::resource('schedules.slots', InstitutionClassroomScheduleSlotController::class)->shallow();
    Route::resource('schedules.curriculum', InstitutionClassroomCurriculumController::class)->shallow();
    Route::resource('curriculum.topics', InstitutionClassroomCurriculumTopicController::class)->shallow();
});
```

## 4. Frontend Yapısı

### 4.1 Yeni Komponentler
- [x] `resources/js/Components/Schedule/WeeklySchedule.jsx`
  - Haftalık program görünümü
  - Slot yönetimi
  - Drag & Drop desteği

- [x] `resources/js/Components/Schedule/SlotForm.jsx`
  - Ders ve öğretmen seçimi
  - Validasyon kontrolleri

- [x] `resources/js/Components/Curriculum/WeeklyTopics.jsx`
  - Haftalık konu planı
  - Topic seçimi ve yönetimi

### 4.2 Yeni Sayfalar
- [x] `resources/js/Pages/Admin/Institutions/Classrooms/Schedule/Index.jsx`
- [x] `resources/js/Pages/Admin/Institutions/Classrooms/Schedule/Create.jsx`
- [x] `resources/js/Pages/Admin/Institutions/Classrooms/Schedule/Show.jsx`
- [x] `resources/js/Pages/Admin/Institutions/Classrooms/Schedule/Edit.jsx`

### 4.3 Mevcut Sayfalarda Güncellemeler
- [x] `resources/js/Pages/Admin/Institutions/Classrooms/Show.jsx`
  - Program sekmesi eklenmesi
  - Müfredat sekmesi eklenmesi

## 5. Önemli Noktalar ve Kontroller

### 5.1 Validasyon Kontrolleri
- [ ] Öğretmen-Ders uyumu kontrolü
- [ ] Slot çakışma kontrolü
- [ ] Haftalık ders saati kontrolü
- [ ] Topic ID'leri kontrolü

### 5.2 Performans Optimizasyonları
- [ ] Eager loading kullanımı
- [ ] JSON kolonların indekslenmesi
- [ ] N+1 sorgu optimizasyonları

### 5.3 Cache Stratejisi
- [ ] Program cache'leme
- [ ] Müfredat cache'leme
- [ ] Cache invalidation kuralları

## 6. Deployment Kontrol Listesi

### 6.1 Veritabanı
- [ ] Migration'ların sırası
- [ ] Foreign key kontrolleri
- [ ] İndeks optimizasyonları

### 6.2 Cache
- [ ] Cache prefix'leri
- [ ] Cache temizleme stratejisi
- [ ] Warm-up scriptleri

### 6.3 Monitoring
- [ ] Query logging
- [ ] Error tracking
- [ ] Performance monitoring

## 7. Dokümantasyon

### 7.1 Teknik Dokümantasyon
- [ ] API endpoint detayları
- [ ] Model ilişkileri
- [ ] Cache stratejisi

### 7.2 Kullanıcı Dokümantasyonu
- [ ] Program oluşturma kılavuzu
- [ ] Müfredat yönetimi kılavuzu
- [ ] Hata mesajları ve çözümleri

## 8. İlerleme Sırası

1. Model ve Migration oluşturma
2. Temel CRUD işlemleri
3. Frontend komponentleri
4. Validasyon ve kontroller
5. Cache implementasyonu
6. Dokümantasyon
7. Deployment hazırlıkları

## 9. Kritik Noktalar

1. Veri Tutarlılığı
   - Slot çakışmalarının engellenmesi
   - Öğretmen-ders uyumunun kontrolü
   - Müfredat-program uyumu

2. Performans
   - Büyük veri setlerinde performans
   - Cache stratejisi
   - Query optimizasyonları

3. UX/UI
   - Sezgisel arayüz
   - Hata mesajları
   - Loading states
   - Responsive tasarım 