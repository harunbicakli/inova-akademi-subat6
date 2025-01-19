# RFC: Sınıf Ders Programı ve Müfredat Takip Sistemi

## Bağımlılıklar

### Komponentler
1. GradeSelect (`resources/js/Components/GradeSelect.jsx`)
   ```jsx
   <GradeSelect
       value={selectedGrade}
       onChange={(e) => setSelectedGrade(e.value)}
       placeholder="Sınıf Seviyesi Seçin"
   />
   ```
   - Özellikler:
     - PrimeReact Dropdown tabanlı
     - Filtreleme desteği
     - Placeholder desteği

2. LessonSelect (`resources/js/Components/LessonSelect.jsx`)
   ```jsx
   <LessonSelect
       value={selectedLesson}
       onChange={(e) => setSelectedLesson(e.value)}
       placeholder="Ders Seçin"
       grade={selectedGrade} // Sınıf seviyesine göre filtreleme
   />
   ```
   - Özellikler:
     - Sınıf seviyesine göre ders filtreleme
     - PrimeReact Dropdown tabanlı
     - Çoklu seçim desteği
     - Arama ve filtreleme

## Özet
Bu RFC, kurum bünyesindeki sınıfların ders programlarının oluşturulması, müfredat takibi ve konuların planlanması için gerekli sistem tasarımını açıklar.

## Motivasyon
Kurumların sınıf bazlı ders programlarını oluşturabilmesi, müfredatı takip edebilmesi ve konuların planlanmasını sağlayabilmesi için entegre bir sisteme ihtiyaç vardır.

## Tasarım Detayları

### 1. Veri Modelleri

#### InstitutionClassroomSchedule
```sql
CREATE TABLE institution_classroom_schedules (
    id bigint unsigned NOT NULL AUTO_INCREMENT,
    institution_id bigint unsigned NOT NULL,
    classroom_id bigint unsigned NOT NULL,
    academic_period_id bigint unsigned NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE,
    FOREIGN KEY (classroom_id) REFERENCES institution_classrooms(id) ON DELETE CASCADE,
    FOREIGN KEY (academic_period_id) REFERENCES institution_academic_periods(id) ON DELETE CASCADE
)
```

#### InstitutionClassroomScheduleSlot
```sql
CREATE TABLE institution_classroom_schedule_slots (
    id bigint unsigned NOT NULL AUTO_INCREMENT,
    schedule_id bigint unsigned NOT NULL,
    day_slot_id bigint unsigned NOT NULL,
    lesson_id bigint unsigned NOT NULL,
    teacher_id bigint unsigned NOT NULL,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (schedule_id) REFERENCES institution_classroom_schedules(id) ON DELETE CASCADE,
    FOREIGN KEY (day_slot_id) REFERENCES institution_day_slots(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    UNIQUE KEY unique_schedule_slot (schedule_id, day_slot_id)
)
```

#### InstitutionClassroomCurriculum
```sql
CREATE TABLE institution_classroom_curriculums (
    id bigint unsigned NOT NULL AUTO_INCREMENT,
    schedule_id bigint unsigned NOT NULL,
    week_number int NOT NULL,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (schedule_id) REFERENCES institution_classroom_schedules(id) ON DELETE CASCADE,
    UNIQUE KEY unique_schedule_week (schedule_id, week_number)
)
```

#### InstitutionClassroomCurriculumTopics
```sql
CREATE TABLE institution_classroom_curriculum_topics (
    id bigint unsigned NOT NULL AUTO_INCREMENT,
    curriculum_id bigint unsigned NOT NULL,
    lesson_id bigint unsigned NOT NULL,
    topic_ids JSON NOT NULL, -- [1, 2, 3] şeklinde topic ID'leri
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (curriculum_id) REFERENCES institution_classroom_curriculums(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
)
```

### 2. Ders Programı Oluşturma Süreci

#### 2.1 Ön Koşullar
- Kurumun çalışma günleri tanımlanmış olmalı (`institution_working_days`)
- Günlük ders slotları tanımlanmış olmalı (`institution_day_slots`)
- Aktif bir akademik dönem olmalı (`institution_academic_periods`)
- Sınıf tanımlanmış olmalı (`institution_classrooms`)
- Dersler tanımlanmış olmalı (`lessons`)
- Öğretmenler ve branşları tanımlanmış olmalı (`teachers`)

#### 2.2 Süreç Adımları
1. Sınıf Programı Oluşturma
   - Kurum ve sınıf seçimi
   - Akademik dönem seçimi
   - Program kaydının oluşturulması

2. Slot Atamaları
   - Her slot için:
     - Gün ve saat seçimi (`day_slot_id`)
     - `LessonSelect` komponenti ile ders seçimi
     - Seçilen dersin branşına sahip öğretmenler listelenir
     - Öğretmen seçimi
     - Çakışma kontrolü

3. Müfredat Planlama
   - Hafta seçimi/oluşturma
   - Her ders için konu seçimi
   - Konuların JSON formatında kaydedilmesi

### 3. Validasyon Kuralları

#### 3.1 Slot Kontrolleri
- Aynı slot'a birden fazla ders atanamaz
- Bir öğretmen aynı slot'ta birden fazla derste olamaz
- Öğretmenin branşı ile ders uyumlu olmalı

#### 3.2 Müfredat Kontrolleri
- Hafta numarası akademik dönem sınırları içinde olmalı
- Topic ID'leri ilgili derse ait olmalı
- JSON formatındaki topic_ids geçerli bir dizi olmalı

### 4. API Endpoints
```
GET /api/institutions/{institution}/classrooms/{classroom}/schedules
POST /api/institutions/{institution}/classrooms/{classroom}/schedules
GET /api/institutions/{institution}/classrooms/{classroom}/schedules/{schedule}/slots
POST /api/institutions/{institution}/classrooms/{classroom}/schedules/{schedule}/slots
GET /api/institutions/{institution}/classrooms/{classroom}/schedules/{schedule}/curriculum
POST /api/institutions/{institution}/classrooms/{classroom}/schedules/{schedule}/curriculum
```

### 5. Örnek Kullanım

```php
// 1. Sınıf programı oluşturma
$schedule = InstitutionClassroomSchedule::create([
    'institution_id' => $institution->id,
    'classroom_id' => $classroom->id,
    'academic_period_id' => $academicPeriod->id
]);

// 2. Slot atamaları
$schedule->slots()->createMany([
    [
        'day_slot_id' => 1, // Pazartesi 1. saat
        'lesson_id' => $math->id,
        'teacher_id' => $mathTeacher->id
    ],
    [
        'day_slot_id' => 2, // Pazartesi 2. saat
        'lesson_id' => $physics->id,
        'teacher_id' => $physicsTeacher->id
    ]
]);

// 3. Müfredat oluşturma
$curriculum = $schedule->curriculums()->create([
    'week_number' => 1
]);

// 4. Haftalık konular
$curriculum->topics()->createMany([
    [
        'lesson_id' => $math->id,
        'topic_ids' => [1, 2, 3] // İlgili matematik konuları
    ],
    [
        'lesson_id' => $physics->id,
        'topic_ids' => [4, 5] // İlgili fizik konuları
    ]
]);
```

## Güvenlik Konuları
- Yetkilendirme kontrolleri
- Veri tutarlılığı kontrolleri
- İşlem logları

## Test Planı
1. Birim Testleri
   - Model ilişkileri
   - Validasyon kuralları
   - JSON veri yapısı kontrolleri

2. Entegrasyon Testleri
   - API endpoints
   - Veri tutarlılığı
   - Çakışma kontrolleri

3. UI Testleri
   - Komponent testleri
   - Kullanıcı etkileşimi
   - Responsive tasarım

## Gelecek Geliştirmeler
1. Otomatik ders programı oluşturma
2. Öğretmen tercih sistemi
3. Performans raporlama
4. Veli bilgilendirme sistemi 