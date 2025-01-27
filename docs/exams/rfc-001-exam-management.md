# RFC-001: Sınav Yönetim Sistemi

## Genel Bakış
Bu RFC, sınav yönetim sisteminin temel yapısını, veri modellerini ve işlevselliğini tanımlar.

## Sınav Tipleri

### 1. Sistem Geneli Sınavlar
- Birden fazla kurumun katılabildiği sınavlar
- Genel sıralama yapılabilir
- Önceden tarih belirleme
- Toplu sonuç yükleme

### 2. Kurum Geneli Sınavlar
- Kurum içi sınavlar
- Kurum bazlı sıralama
- Önceden tarih belirleme
- Toplu sonuç yükleme

### 3. Bireysel Sınavlar
- Öğrenci bazlı deneme sonuçları
- Sıralama yok
- Sadece veri tutma amaçlı
- Bireysel sonuç girişi

## Veri Modelleri

### Sınav Şemaları (exam_schemas)
```php
Schema::create('exam_schemas', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->text('description')->nullable();
    $table->boolean('is_active')->default(true);
    $table->timestamps();
    $table->softDeletes();
});
```

### Sınav Şema Detayları (exam_schema_details)
```php
Schema::create('exam_schema_details', function (Blueprint $table) {
    $table->id();
    $table->foreignId('exam_schema_id')->constrained()->cascadeOnDelete();
    $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
    $table->integer('question_count');
    $table->decimal('point_per_question', 8, 2)->default(1.00);
    $table->timestamps();
});
```

### Cevap Anahtarları (answer_keys)
```php
Schema::create('answer_keys', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->foreignId('institution_id')->nullable()->constrained()->nullOnDelete();
    $table->boolean('is_active')->default(true);
    $table->timestamps();
    $table->softDeletes();
});
```

### Cevap Anahtarı Detayları (answer_key_details)
```php
Schema::create('answer_key_details', function (Blueprint $table) {
    $table->id();
    $table->foreignId('answer_key_id')->constrained()->cascadeOnDelete();
    $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
    $table->integer('question_number');
    $table->string('answer_value');
    $table->string('book_number')->default('A');
    $table->foreignId('topic_id')->nullable()->constrained()->nullOnDelete();
    $table->timestamps();
});
```

### Sınavlar (exams)
```php
Schema::create('exams', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->text('description')->nullable();
    $table->foreignId('exam_schema_id')->constrained()->restrictOnDelete();
    $table->foreignId('answer_key_id')->constrained()->restrictOnDelete();
    $table->enum('type', ['system', 'institution', 'individual']);
    $table->foreignId('institution_id')->nullable()->constrained()->nullOnDelete();
    $table->dateTime('exam_date');
    $table->boolean('is_active')->default(true);
    $table->timestamps();
    $table->softDeletes();
});
```

### Sınav Sonuçları (exam_results)
```php
Schema::create('exam_results', function (Blueprint $table) {
    $table->id();
    $table->foreignId('exam_id')->constrained()->cascadeOnDelete();
    $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
    $table->integer('question_number');
    $table->foreignId('student_id')->constrained()->cascadeOnDelete();
    $table->foreignId('topic_id')->nullable()->constrained()->nullOnDelete();
    $table->enum('status', ['correct', 'incorrect', 'empty']);
    $table->string('marked_answer')->nullable();
    $table->string('book_number')->default('A');
    $table->timestamps();
});
```

## Sonuç Yükleme Metodları

### 1. FMT/TXT ile Yükleme
- Önceden tanımlanmış cevap anahtarı gerekli
- FmtReader servisi ile TXT dosyası parse edilir
- Her öğrenci için:
  * İşaretlenen cevaplar
  * Doğru/Yanlış/Boş durumları
  * Konu bazlı analiz
  * Kitapçık türü kontrolü

### 2. Excel ile Yükleme (Gelecek Özellik)
- Önerilen format:
  * Her ders için ayrı sheet
  * Öğrenci bilgileri (ID, Ad Soyad)
  * Soru numaraları ve cevaplar
  * Kitapçık bilgisi
  * Konu eşleştirme için ayrı bir sheet

### 3. Manuel Sonuç Girişi
- Öğrenci seçimi
- Ders bazlı giriş
- Her soru için:
  * Doğru/Yanlış/Boş durumu
  * İşaretlenen cevap
  * Kitapçık türü
  * Konu seçimi (opsiyonel)

## Kullanıcı Arayüzü Gereksinimleri

### Sınav Şemaları
- Şema oluşturma/düzenleme
- Ders ve soru sayıları belirleme
- Soru başına puan ayarlama

### Cevap Anahtarları
- Anahtar oluşturma/düzenleme
- Kitapçık bazlı cevap girişi
- Konu eşleştirme
- Toplu içe aktarma

### Sınav Yönetimi
- Sınav oluşturma/düzenleme
- Tarih belirleme
- Şema ve cevap anahtarı seçimi
- Katılımcı yönetimi

### Sonuç Girişi
1. FMT/TXT Yükleme
   - Dosya yükleme
   - Doğrulama
   - Hata raporlama
   - Toplu işlem

2. Excel Yükleme (Gelecek)
   - Şablon indirme
   - Dosya yükleme
   - Doğrulama
   - Hata raporlama

3. Manuel Giriş
   - Öğrenci seçimi
   - Ders seçimi
   - Soru bazlı giriş
   - Toplu kayıt

### Raporlama
- Öğrenci bazlı
- Sınıf bazlı
- Kurum bazlı
- Sistem geneli
- Konu bazlı analiz
- Soru bazlı analiz

## Güvenlik
- Rol tabanlı erişim
- Kurum bazlı izolasyon
- Veri doğrulama
- İşlem logları

## Gelecek Özellikler
1. Excel ile sonuç yükleme
2. Optik form şablonu ile eşleştirme
3. Mobil uygulama desteği
4. Gerçek zamanlı analiz
5. PDF rapor çıktısı 