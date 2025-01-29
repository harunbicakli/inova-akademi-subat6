# RFC-002: Sınav Sonuç Yönetim Sistemi

## Genel Bakış
Bu RFC, sınav sonuç yönetim sisteminin temel yapısını, veri modellerini ve işlevselliğini tanımlar.

## Veri Modelleri

### Toplu Sınavlar (batch_exams)
```php
Schema::create('batch_exams', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->text('description')->nullable();
    $table->foreignId('answer_key_id')->constrained('answer_keys')->restrictOnDelete();
    $table->dateTime('exam_date')->nullable();
    $table->json('exam_preview')->nullable()->comment('Sınav genel bilgileri (ortalama net, katılımcı sayısı vb.)');
    $table->boolean('is_active')->default(true);
    $table->timestamps();
    $table->softDeletes();
});
```

### Toplu Sınav Kurumları (batch_exam_institutions)
```php
Schema::create('batch_exam_institutions', function (Blueprint $table) {
    $table->id();
    $table->foreignId('batch_exam_id')->constrained()->cascadeOnDelete();
    $table->foreignId('institution_id')->constrained()->cascadeOnDelete();
    $table->timestamps();

    $table->unique(['batch_exam_id', 'institution_id']);
});
```

### Sınavlar (exams)
```php
Schema::create('exams', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->text('description')->nullable();
    $table->foreignId('exam_schema_id')->constrained()->restrictOnDelete();
    $table->foreignId('answer_key_id')->constrained('answer_keys')->restrictOnDelete();
    $table->foreignId('batch_exam_id')->nullable()->constrained()->nullOnDelete();
    $table->enum('type', ['system', 'institution', 'individual']);
    $table->foreignId('institution_id')->nullable()->constrained()->nullOnDelete();
    $table->foreignId('student_id')->nullable()->constrained()->nullOnDelete();
    $table->dateTime('exam_date')->nullable();
    $table->json('exam_preview')->nullable()->comment('Sınav genel bilgileri (ortalama net, katılımcı sayısı vb.)');
    $table->boolean('is_active')->default(true);
    $table->timestamps();
    $table->softDeletes();
});
```

### Sınav Katılımcıları (exam_participants)
```php
Schema::create('exam_participants', function (Blueprint $table) {
    $table->id();
    $table->foreignId('exam_id')->constrained()->cascadeOnDelete();
    $table->foreignId('student_id')->constrained()->cascadeOnDelete();
    // Genel sonuç bilgileri
    $table->decimal('net', 8, 2)->default(0);
    $table->integer('correct_answers')->default(0);
    $table->integer('wrong_answers')->default(0);
    $table->integer('empty_answers')->default(0);
    // Sıralama bilgileri
    $table->json('rankings')->nullable()->comment('Sıralama bilgileri (sınıf, okul, genel)');
    $table->integer('general_rank')->nullable()->index();
    $table->integer('school_rank')->nullable()->index();
    $table->integer('class_rank')->nullable()->index();
    $table->timestamps();

    $table->unique(['exam_id', 'student_id']);
    // Net ve sıralama kolonları için indeksler
    $table->index(['exam_id', 'net']);
    $table->index(['exam_id', 'general_rank']);
    $table->index(['exam_id', 'school_rank']);
    $table->index(['exam_id', 'class_rank']);
});
```

### Sınav Sonuçları (exam_results)
```php
Schema::create('exam_results', function (Blueprint $table) {
    $table->id();
    $table->foreignId('exam_id')->constrained()->cascadeOnDelete();
    $table->foreignId('exam_participant_id')->constrained()->cascadeOnDelete();
    $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
    $table->foreignId('topic_id')->nullable()->constrained()->nullOnDelete();
    $table->integer('question_number');
    $table->enum('status', ['correct', 'incorrect', 'empty']);
    $table->string('marked_answer')->nullable();
    $table->string('book_number')->default('A');
    $table->timestamps();
    $table->unique(['exam_id', 'exam_participant_id', 'lesson_id', 'question_number', 'book_number'], 'exam_results_unique_index');
});
```

## Model İlişkileri

### BatchExam Model
```php
class BatchExam extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'answer_key_id',
        'exam_date',
        'exam_preview',
        'is_active'
    ];

    protected $casts = [
        'exam_preview' => 'json',
        'exam_date' => 'datetime',
        'is_active' => 'boolean'
    ];

    public function answerKey(): BelongsTo
    {
        return $this->belongsTo(AnswerKey::class);
    }

    public function institutions(): BelongsToMany
    {
        return $this->belongsToMany(Institution::class, 'batch_exam_institutions')
            ->withTimestamps();
    }

    public function exams(): HasMany
    {
        return $this->hasMany(Exam::class);
    }
}
```

### BatchExamInstitution Model
```php
class BatchExamInstitution extends Model
{
    protected $fillable = [
        'batch_exam_id',
        'institution_id'
    ];

    public function batchExam(): BelongsTo
    {
        return $this->belongsTo(BatchExam::class);
    }

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }
}
```

### Exam Model
```php
class Exam extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'exam_schema_id',
        'answer_key_id',
        'batch_exam_id',
        'type',
        'institution_id',
        'student_id',
        'exam_date',
        'exam_preview',
        'is_active'
    ];

    protected $casts = [
        'exam_preview' => 'json',
        'exam_date' => 'datetime',
        'is_active' => 'boolean'
    ];

    public function schema(): BelongsTo
    {
        return $this->belongsTo(ExamSchema::class, 'exam_schema_id');
    }

    public function answerKey(): BelongsTo
    {
        return $this->belongsTo(AnswerKey::class);
    }

    public function batchExam(): BelongsTo
    {
        return $this->belongsTo(BatchExam::class);
    }

    public function institution(): BelongsTo
    {
        return $this->belongsTo(Institution::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function participants(): HasMany
    {
        return $this->hasMany(ExamParticipant::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(ExamResult::class);
    }
}
```

### ExamParticipant Model
```php
class ExamParticipant extends Model
{
    protected $fillable = [
        'exam_id',
        'student_id',
        'net',
        'correct_answers',
        'wrong_answers',
        'empty_answers',
        'rankings',
        'general_rank',
        'school_rank',
        'class_rank'
    ];

    protected $casts = [
        'net' => 'decimal:2',
        'correct_answers' => 'integer',
        'wrong_answers' => 'integer',
        'empty_answers' => 'integer',
        'rankings' => 'json',
        'general_rank' => 'integer',
        'school_rank' => 'integer',
        'class_rank' => 'integer'
    ];

    public function exam()
    {
        return $this->belongsTo(Exam::class);
    }

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function results()
    {
        return $this->hasMany(ExamResult::class);
    }

    // Sıralama bilgilerini güncelle
    public function updateRankings(array $rankings)
    {
        $this->update([
            'rankings' => $rankings,
            'general_rank' => $rankings['general'] ?? null,
            'school_rank' => $rankings['school'] ?? null,
            'class_rank' => $rankings['class'] ?? null
        ]);
    }

    // Net hesaplama
    public function calculateNet()
    {
        // Örnek: 4 yanlış 1 doğruyu götürüyor
        $wrongPenalty = $this->wrong_answers * 0.25;
        $net = $this->correct_answers - $wrongPenalty;
        
        $this->update(['net' => $net]);
        
        return $net;
    }
}
```

## Sonuç Yükleme Metodları

### 1. FMT/TXT ile Yükleme
- Önceden tanımlanmış cevap anahtarı gerekli
- FmtReader servisi ile TXT dosyası parse edilir
- Her öğrenci için:
  * Katılımcı kaydı oluşturulur
  * İşaretlenen cevaplar kaydedilir
  * Doğru/Yanlış/Boş durumları belirlenir
  * Konu bazlı analiz yapılır
  * Kitapçık türü kontrolü yapılır
  * Net bilgileri hesaplanır ve result_preview'a kaydedilir

### 2. Excel ile Yükleme
- Şablon indirme özelliği
- Her ders için ayrı sheet
- Öğrenci bilgileri (ID, Ad Soyad)
- Soru numaraları ve cevaplar
- Kitapçık bilgisi
- Konu eşleştirme
- Doğrulama ve hata raporlama
- Toplu işlem ve katılımcı kayıtları

### 3. Manuel Giriş (Sadece Individual Tip)
- Öğrenci seçimi (student_id ile)
- Ders bazlı giriş
- Her soru için:
  * Doğru/Yanlış/Boş durumu
  * İşaretlenen cevap
  * Kitapçık türü
  * Konu seçimi (opsiyonel)

## Önbellek Yönetimi

### exam_preview Yapısı
```json
{
    "total_participants": 120,
    "lesson_stats": {
        "matematik": {
            "average_net": 12.5,
            "max_net": 35.0,
            "min_net": 2.0
        },
        "turkce": {
            "average_net": 15.2,
            "max_net": 38.0,
            "min_net": 5.0
        }
    },
    "class_averages": {
        "9-A": {
            "total_net": 85.5,
            "rank": 1
        },
        "9-B": {
            "total_net": 75.2,
            "rank": 2
        }
    }
}
```

### result_preview Yapısı
```json
{
    "total_net": 65.5,
    "lesson_nets": {
        "matematik": {
            "net": 12.5,
            "correct": 15,
            "incorrect": 5,
            "empty": 20
        },
        "turkce": {
            "net": 18.0,
            "correct": 20,
            "incorrect": 4,
            "empty": 16
        }
    },
    "rankings": {
        "school": 125,
        "class": 5,
        "general": 1250
    }
}
```

### rankings JSON Yapısı
```json
{
    "general": {
        "rank": 1250,
        "total_participants": 5000,
        "percentile": 25
    },
    "school": {
        "rank": 125,
        "total_participants": 500,
        "percentile": 25
    },
    "class": {
        "rank": 5,
        "total_participants": 30,
        "percentile": 16.67
    }
}
```

## Güvenlik ve Doğrulama
- Sınav tipine göre erişim kontrolü
- Kurum bazlı izolasyon
- Veri bütünlüğü kontrolü
- İşlem logları

## Performans Optimizasyonu
- Toplu işlemler için kuyruk kullanımı
- Önbellek kullanımı (exam_preview ve result_preview)
- Sayfalama ve lazy loading
- İndeks optimizasyonu 