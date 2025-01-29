# Sınıf Yönetim Sistemi RFC

## İçindekiler
1. [Genel Bakış](#genel-bakış)
2. [Veri Tabanı Yapısı](#veri-tabanı-yapısı)
3. [Frontend Gereksinimleri](#frontend-gereksinimleri)
4. [Backend Gereksinimleri](#backend-gereksinimleri)
5. [Öncelik Sırası](#öncelik-sırası)

## Genel Bakış

Bu RFC, eğitim kurumları için sınıf yönetimi, ders programı ve müfredat planlama sistemini detaylandırmaktadır.

## Veri Tabanı Yapısı

### Kurum Çalışma Günleri Tablosu (institution_working_days)
```sql
CREATE TABLE institution_working_days (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    institution_id bigint(20) UNSIGNED NOT NULL,
    day_of_week tinyint NOT NULL, -- 1: Pazartesi, 7: Pazar
    start_time time NOT NULL, -- Günün başlangıç saati
    end_time time NOT NULL, -- Günün bitiş saati
    is_active boolean DEFAULT true,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE,
    UNIQUE KEY (institution_id, day_of_week) -- Aynı kurum için aynı gün tekrar edilemesin
);
```

### Gün İçi Slot Tablosu (institution_day_slots)
```sql
CREATE TABLE institution_day_slots (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    institution_working_day_id bigint(20) UNSIGNED NOT NULL,
    start_time time NOT NULL, -- Slot başlangıç saati
    end_time time NOT NULL, -- Slot bitiş saati
    type enum('lesson', 'break') NOT NULL, -- Ders mi teneffüs mü?
    name varchar(255) NULL, -- Örn: "1. Ders" veya "Öğle Arası"
    is_active boolean DEFAULT true,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (institution_working_day_id) REFERENCES institution_working_days(id) ON DELETE CASCADE,
    INDEX idx_slot_time_range (institution_working_day_id, start_time, end_time)
);
```

### Kurum Eğitim Dönemleri Tablosu (institution_terms)
```sql
CREATE TABLE institution_terms (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    institution_id bigint(20) UNSIGNED NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (institution_id) REFERENCES institutions(id)
);
```

### Kurum Özel Günler Tablosu (institution_special_days)
```sql
CREATE TABLE institution_special_days (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    institution_id bigint(20) UNSIGNED NOT NULL,
    date date NOT NULL,
    description varchar(255) NOT NULL,
    is_holiday boolean DEFAULT true,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (institution_id) REFERENCES institutions(id)
);
```

### Sınıflar Tablosu (classrooms)
```sql
CREATE TABLE classrooms (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    name varchar(255) NOT NULL,
    institution_id bigint(20) UNSIGNED NOT NULL,
    teacher_id bigint(20) UNSIGNED NULL, -- Sınıf öğretmeni (opsiyonel)
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (institution_id) REFERENCES institutions(id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id)
);
```

### Sınıf Öğrencileri Tablosu (classroom_student)
```sql
CREATE TABLE classroom_student (
    classroom_id bigint(20) UNSIGNED NOT NULL,
    student_id bigint(20) UNSIGNED NOT NULL,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (classroom_id, student_id),
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id),
    FOREIGN KEY (student_id) REFERENCES students(id)
);
```

### Sınıf Ders Programı Tablosu (classroom_schedules)
```sql
CREATE TABLE classroom_schedules (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    classroom_id bigint(20) UNSIGNED NOT NULL,
    day_of_week tinyint NOT NULL,
    lesson_hour_start time NOT NULL,
    lesson_hour_end time NOT NULL,
    lesson_id bigint(20) UNSIGNED NOT NULL,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id),
    FOREIGN KEY (lesson_id) REFERENCES lessons(id)
);
```

### Haftalık Ders Planları Tablosu (weekly_lesson_plans)
```sql
CREATE TABLE weekly_lesson_plans (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    classroom_id bigint(20) UNSIGNED NOT NULL,
    week_start_date date NOT NULL,
    week_end_date date NOT NULL,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id)
);
```

### Haftalık Plan Konuları Tablosu (weekly_plan_topics)
```sql
CREATE TABLE weekly_plan_topics (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    weekly_plan_id bigint(20) UNSIGNED NOT NULL,
    topic_id bigint(20) UNSIGNED NOT NULL,
    lesson_id bigint(20) UNSIGNED NOT NULL,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (weekly_plan_id) REFERENCES weekly_lesson_plans(id),
    FOREIGN KEY (topic_id) REFERENCES topics(id),
    FOREIGN KEY (lesson_id) REFERENCES lessons(id)
);
```

## Frontend Gereksinimleri

### 1. Kurum Ayarları Modülü
- Çalışma saatleri tanımlama ekranı
  - Günlük çalışma saatleri yönetimi
    - Her gün için başlangıç/bitiş saatleri
    - Gün bazlı aktiflik durumu
  - Slot yönetimi
    - Ders slotları (40/45 dk)
    - Teneffüs slotları (5/10/15 dk)
    - Öğle arası gibi özel molalar
    - Her slot için:
      - Başlangıç/bitiş saati
      - Slot tipi (ders/teneffüs)
      - Özel isim tanımlama
      - Aktiflik durumu
  - Slot validasyonları
    - Çakışma kontrolü
    - Ardışık slot kontrolü
    - Gün başlangıç/bitiş saati kontrolü
  - Toplu slot işlemleri
    - Tüm gün slotlarını düzenleme
- Eğitim dönemi tanımlama
  - Başlangıç/bitiş tarihleri
  - Özel günler ve tatiller

### 2. Sınıf Yönetimi Modülü
- Sınıf oluşturma (3 aşamalı wizard)
  1. Kurum seçimi
  2. Öğrenci seçimi
  3. Sınıf öğretmeni seçimi (opsiyonel)
- Sınıf düzenleme
  - Öğrenci ekleme/çıkarma
  - Öğretmen değiştirme

### 3. Ders Programı Modülü
- Ders programı oluşturma ekranı
  - Günlük ders saatleri görünümü
  - Ders seçim paneli
  - Haftalık özet paneli
- Program düzenleme ekranı
  - Sürükle-bırak desteği
  - Çakışma kontrolü

### 4. Müfredat Planlama Modülü
- Haftalık plan oluşturma
  - Konu seçim paneli
  - Hafta seçimi
  - Özel gün gösterimi
- Plan kopyalama
  - Sınıflar arası plan kopyalama
  - Toplu işlem desteği

## Backend Gereksinimleri

### 1. Temel API Endpoints
- Kurum ayarları CRUD işlemleri
- Sınıf yönetimi CRUD işlemleri
- Ders programı CRUD işlemleri
- Müfredat planlama CRUD işlemleri

### 2. Validasyon Kuralları
- Sınıf başına bir öğretmen kontrolü
- Öğrenci tekil sınıf kontrolü
- Ders saati çakışma kontrolü
- Tarih aralığı kontrolleri

### 3. Business Logic
- Ders programı optimizasyonu
- Müfredat dağılım kontrolü
- Özel gün/tatil hesaplamaları

## Öncelik Sırası

1. Kurum Ayarları
   - Çalışma saatleri tanımlama
   - Eğitim dönemi ve özel günler

2. Sınıf Yönetimi
   - Temel CRUD işlemleri
   - Öğrenci-öğretmen atamaları

3. Ders Programı
   - Program oluşturma
   - Düzenleme ve kontroller

4. Müfredat Planlama
   - Haftalık planlar
   - Konu dağılımları
