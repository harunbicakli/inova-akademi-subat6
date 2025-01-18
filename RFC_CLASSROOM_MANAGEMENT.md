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
    start_time time NOT NULL,
    end_time time NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_institution_day (institution_id, day_of_week)
);
```

### Gün İçi Slot Tablosu (institution_day_slots)
```sql
CREATE TABLE institution_day_slots (
    id bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
    institution_working_day_id bigint(20) UNSIGNED NOT NULL,
    start_time time NOT NULL,
    end_time time NOT NULL,
    type enum('lesson', 'break') NOT NULL,
    name varchar(255) NULL,
    is_active boolean DEFAULT true,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (institution_working_day_id) REFERENCES institution_working_days(id) ON DELETE CASCADE,
    INDEX idx_slot_time_range (institution_working_day_id, start_time, end_time)
);
```

## Frontend Gereksinimleri

### 1. Kurum Çalışma Saatleri Modülü
- Ana Sayfa (Index.jsx)
  - Günlere göre kart görünümü
  - Her kart için:
    - Gün adı ve çalışma saatleri
    - Timeline ile slot gösterimi
    - Slot ekleme/düzenleme butonları
  - Yeni gün ekleme butonu

- Çalışma Günü Formu (WorkingDayForm.jsx)
  - Gün seçimi (yeni eklemede)
  - Başlangıç/bitiş saatleri
  - Aktif/Pasif durumu
  - Form validasyonları

- Slot Formu (SlotForm.jsx)
  - Çoklu slot ekleme desteği
  - Her slot için:
    - Başlangıç/bitiş saati
    - Tip seçimi (ders/teneffüs)
    - Özel isim alanı
  - Dinamik slot ekleme/silme
  - Form validasyonları

### 2. UI Bileşenleri
- PrimeReact kullanımı:
  - Dialog
  - Button
  - Card
  - Timeline
  - InputText
  - Dropdown
  - Checkbox
- Tailwind CSS stilleri
- Toast bildirimleri

## Backend Gereksinimleri

### 1. Controller Yapısı (InstitutionWorkingHourController)
- Index metodu
  - Çalışma günleri ve slotları listele
- Gün işlemleri
  - Ekleme (storeDays)
  - Güncelleme (updateDay)
  - Silme (destroyDay)
- Slot işlemleri
  - Ekleme (storeSlots)
  - Güncelleme (updateSlot)
  - Silme (destroySlot)

### 2. Model İlişkileri
- Institution -> hasMany -> WorkingDay
- WorkingDay -> hasMany -> DaySlot
- Accessor ve mutator metodları

### 3. Validasyon Kuralları
- Gün validasyonları:
  - Tekrar eden gün kontrolü
  - Saat formatı kontrolü
  - Başlangıç < Bitiş kontrolü
- Slot validasyonları:
  - Çakışma kontrolü
  - Saat aralığı kontrolü
  - Tip kontrolü

## Öncelik Sırası

1. Veri Yapısı
   - Migration dosyaları
   - Model ilişkileri
   - Validasyon kuralları

2. Backend İşlemleri
   - Controller metodları
   - Route tanımlamaları
   - İş mantığı kontrolleri

3. Frontend Geliştirme
   - Ana sayfa tasarımı
   - Form bileşenleri
   - Validasyon ve bildirimler

## .cursorrules Entegrasyonu

```json
{
    "defaultStyles": {
        "buttons": {
            "size": "small"
        },
        "datatable": {
            "className": "rounded-lg overflow-hidden",
            "toolbarClassName": "mb-4 dark:bg-gray-900",
            "filterDisplay": "row"
        },
        "inputs": {
            "useIcon": true,
            "iconComponent": "PrimeReact/IconField"
        }
    },
    "apiResponseFormat": {
        "success": {
            "structure": {
                "success": true,
                "data": {},
                "message": "string"
            }
        },
        "error": {
            "structure": {
                "success": false,
                "errors": {},
                "message": "string"
            }
        }
    }
}
``` 