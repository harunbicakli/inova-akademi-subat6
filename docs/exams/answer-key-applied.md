# Cevap Anahtarı Modülü

## Genel Bakış

Cevap anahtarı modülü, sınav sisteminde kullanılan cevap anahtarlarının yönetimini sağlar. Her cevap anahtarı bir sınav şemasına bağlıdır ve farklı kitapçık türleri (A, B, C, vb.) için cevapları içerir.

## İlgili Dosya Yolları

### Model Dosyaları
- `app/Models/AnswerKey.php`
- `app/Models/AnswerKeyDetail.php`
- `app/Models/ExamSchema.php`
- `app/Models/Lesson.php`
- `app/Models/Topic.php`

### Controller Dosyaları
- `app/Http/Controllers/Admin/AnswerKeyController.php`
- `app/Http/Controllers/Admin/TopicController.php`
- `app/Http/Controllers/Admin/LessonController.php`

### Frontend Dosyaları
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/Index.jsx`
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/Create.jsx`
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/Edit.jsx`
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/Show.jsx`
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/LessonAnswers.jsx`
- `resources/js/requests/topics.js`

## Veritabanı Yapısı

### Tablolar

#### answer_keys
```sql
CREATE TABLE answer_keys (
    id bigint unsigned NOT NULL AUTO_INCREMENT,
    institution_id bigint unsigned NOT NULL,
    name varchar(255) NOT NULL,
    description text,
    exam_schema_id bigint unsigned NOT NULL,
    is_active tinyint(1) NOT NULL DEFAULT '1',
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    deleted_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    KEY answer_keys_institution_id_foreign (institution_id),
    KEY answer_keys_exam_schema_id_foreign (exam_schema_id),
    CONSTRAINT answer_keys_institution_id_foreign FOREIGN KEY (institution_id) REFERENCES institutions (id) ON DELETE CASCADE,
    CONSTRAINT answer_keys_exam_schema_id_foreign FOREIGN KEY (exam_schema_id) REFERENCES exam_schemas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

#### answer_key_details
```sql
CREATE TABLE answer_key_details (
    id bigint unsigned NOT NULL AUTO_INCREMENT,
    answer_key_id bigint unsigned NOT NULL,
    lesson_id bigint unsigned NOT NULL,
    topic_id bigint unsigned DEFAULT NULL,
    question_number int NOT NULL,
    book_number varchar(1) NOT NULL,
    answer varchar(1) NOT NULL,
    created_at timestamp NULL DEFAULT NULL,
    updated_at timestamp NULL DEFAULT NULL,
    PRIMARY KEY (id),
    KEY answer_key_details_answer_key_id_foreign (answer_key_id),
    KEY answer_key_details_lesson_id_foreign (lesson_id),
    KEY answer_key_details_topic_id_foreign (topic_id),
    CONSTRAINT answer_key_details_answer_key_id_foreign FOREIGN KEY (answer_key_id) REFERENCES answer_keys (id) ON DELETE CASCADE,
    CONSTRAINT answer_key_details_lesson_id_foreign FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE,
    CONSTRAINT answer_key_details_topic_id_foreign FOREIGN KEY (topic_id) REFERENCES topics (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Model Yapısı

### AnswerKey Model
```php
class AnswerKey extends Model {
    use SoftDeletes;

    protected $fillable = [
        'name',
        'description',
        'exam_schema_id',
        'institution_id',
        'is_active'
    ];

    protected $casts = [
        'is_active' => 'boolean'
    ];

    // İlişkiler
    public function schema() {
        return $this->belongsTo(ExamSchema::class, 'exam_schema_id');
    }

    public function details() {
        return $this->hasMany(AnswerKeyDetail::class);
    }

    public function institution() {
        return $this->belongsTo(Institution::class);
    }
}
```

### AnswerKeyDetail Model
```php
class AnswerKeyDetail extends Model {
    protected $fillable = [
        'answer_key_id',
        'lesson_id',
        'topic_id',
        'question_number',
        'book_number',
        'answer'
    ];

    // İlişkiler
    public function answerKey() {
        return $this->belongsTo(AnswerKey::class);
    }

    public function lesson() {
        return $this->belongsTo(Lesson::class);
    }

    public function topic() {
        return $this->belongsTo(Topic::class);
    }
}
```

## Controller Yapısı

### AnswerKeyController

```php
class AnswerKeyController extends Controller {
    private array $validationMessages = [
        'name.required' => 'Cevap anahtarı adı zorunludur.',
        'name.string' => 'Cevap anahtarı adı metin olmalıdır.',
        'name.max' => 'Cevap anahtarı adı en fazla :max karakter olabilir.',
        'exam_schema_id.required' => 'Sınav şeması seçimi zorunludur.',
        'exam_schema_id.exists' => 'Seçilen sınav şeması bulunamadı.',
        'is_active.boolean' => 'Geçersiz değer.',
        'details.required' => 'En az bir cevap girilmelidir.',
        'details.array' => 'Cevaplar geçersiz formatta.',
        'details.*.question_number.required' => 'Soru numarası zorunludur.',
        'details.*.question_number.integer' => 'Soru numarası sayı olmalıdır.',
        'details.*.book_number.required' => 'Kitapçık numarası zorunludur.',
        'details.*.book_number.string' => 'Kitapçık numarası geçersiz.',
        'details.*.answer.required' => 'Cevap zorunludur.',
        'details.*.answer.string' => 'Cevap geçersiz.',
        'details.*.lesson_id.required' => 'Ders seçimi zorunludur.',
        'details.*.lesson_id.exists' => 'Seçilen ders bulunamadı.',
        'details.*.topic_id.exists' => 'Seçilen konu bulunamadı.'
    ];

    public function store(Request $request, Institution $institution) {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'exam_schema_id' => 'required|exists:exam_schemas,id',
                'is_active' => 'boolean',
                'details' => 'required|array',
                'details.*.question_number' => 'required|integer',
                'details.*.book_number' => 'required|string|max:1',
                'details.*.answer' => 'required|string|max:1',
                'details.*.lesson_id' => 'required|exists:lessons,id',
                'details.*.topic_id' => 'nullable|exists:topics,id'
            ], $this->validationMessages);

            DB::beginTransaction();

            $answerKey = $institution->answerKeys()->create([
                'name' => $validated['name'],
                'description' => $validated['description'],
                'exam_schema_id' => $validated['exam_schema_id'],
                'is_active' => $validated['is_active']
            ]);

            $answerKey->details()->createMany($validated['details']);

            DB::commit();

            return redirect()
                ->route('admin.institutions.exams.answer-keys.show', [$institution->id, $answerKey->id])
                ->with('success', 'Cevap anahtarı başarıyla oluşturuldu.');

        } catch (\Exception $e) {
            DB::rollBack();
            return back()->with('error', 'Cevap anahtarı oluşturulurken hata oluştu: ' . $e->getMessage());
        }
    }

    // Diğer CRUD metodları...
}
```

## Route Yapısı

```php
// routes/web.php
Route::prefix('admin')->name('admin.')->middleware('role:admin')->group(function () {
    Route::prefix('institutions/{institution}/exams')->name('exams.')->group(function () {
        // Answer Keys Routes
        Route::prefix('answer-keys')->name('answer-keys.')->group(function () {
            Route::get('/', [AnswerKeyController::class, 'index'])->name('index');
            Route::get('/create', [AnswerKeyController::class, 'create'])->name('create');
            Route::post('/', [AnswerKeyController::class, 'store'])->name('store');
            Route::get('/{answerKey}', [AnswerKeyController::class, 'show'])->name('show');
            Route::get('/{answerKey}/edit', [AnswerKeyController::class, 'edit'])->name('edit');
            Route::put('/{answerKey}', [AnswerKeyController::class, 'update'])->name('update');
            Route::delete('/{answerKey}', [AnswerKeyController::class, 'destroy'])->name('destroy');
            
            // Lesson specific routes
            Route::prefix('{answerKey}/lesson/{lesson}')->name('lesson.')->group(function () {
                Route::get('/', [AnswerKeyController::class, 'lessonAnswers'])->name('answers');
                Route::post('/', [AnswerKeyController::class, 'storeLessonAnswers'])->name('store');
                Route::put('/', [AnswerKeyController::class, 'updateLessonAnswers'])->name('update');
                Route::delete('/', [AnswerKeyController::class, 'destroyLessonAnswers'])->name('destroy');
            });
        });
    });
});
```

## Frontend Dosyaları

- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/Index.jsx`
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/Create.jsx`
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/Edit.jsx`
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/Show.jsx`
- `resources/js/Pages/Admin/Institutions/Exams/AnswerKeys/LessonAnswers.jsx`

## Güvenlik ve Validasyon

```php
// Controller validasyon kuralları
$validationRules = [
    'name' => 'required|string|max:255',
    'description' => 'nullable|string',
    'exam_schema_id' => 'required|exists:exam_schemas,id',
    'is_active' => 'boolean',
    'details' => 'required|array',
    'details.*.question_number' => 'required|integer',
    'details.*.book_number' => 'required|string|max:1',
    'details.*.answer' => 'required|string|max:1',
    'details.*.lesson_id' => 'required|exists:lessons,id',
    'details.*.topic_id' => 'nullable|exists:topics,id'
];

// Validasyon mesajları
$validationMessages = [
    'name.required' => 'Cevap anahtarı adı zorunludur.',
    'name.string' => 'Cevap anahtarı adı metin olmalıdır.',
    'name.max' => 'Cevap anahtarı adı en fazla :max karakter olabilir.',
    'exam_schema_id.required' => 'Sınav şeması seçimi zorunludur.',
    'exam_schema_id.exists' => 'Seçilen sınav şeması bulunamadı.',
    // ...
];
```

## Yapılacaklar

### 1. Konu Ekleme/Düzenleme Özelliği

#### Genel Akış
1. Show.jsx sayfasında ders listesi dialog'u
2. Her ders için "Konuları Düzenle" butonu
3. LessonAnswers.jsx sayfasına yönlendirme

#### Teknik Detaylar

**Show.jsx Değişiklikleri**
```jsx
// Ders Listesi Dialog Komponenti
const LessonsDialog = ({ visible, onHide, lessons }) => {
    return (
        <Dialog 
            header="Ders Listesi" 
            visible={visible} 
            onHide={onHide}
        >
            <div className="flex flex-col gap-4">
                {lessons.map(lesson => (
                    <div key={lesson.id} className="flex justify-between items-center">
                        <span>{lesson.name}</span>
                        <Link
                            href={route('admin.institutions.exams.answer-keys.lesson.answers', [
                                institution.id,
                                answerKey.id,
                                lesson.id
                            ])}
                            className="btn-primary"
                        >
                            Konuları Düzenle
                        </Link>
                    </div>
                ))}
            </div>
        </Dialog>
    );
};
```

**LessonAnswers.jsx Yapısı**
1. Kitapçık Seçimi (TabView)
2. DataTable Yapısı:
   - Soru No
   - Cevap
   - Konu (Dropdown)
   - Aksiyon (Konu Bağlantısını Kaldır)

**API Entegrasyonu**
```javascript
// resources/js/requests/topics.js kullanımı
import { getTopicsByLesson } from '@/requests/topics';

// Konuları yükleme
const loadTopics = async (lessonId) => {
    const response = await getTopicsByLesson(lessonId);
    if (response.success) {
        setTopics(response.data);
    }
};
```

**Controller Metodları**
```php
// AnswerKeyController.php
public function lessonAnswers(Institution $institution, AnswerKey $answerKey, Lesson $lesson)
{
    $answers = $answerKey->details()
        ->where('lesson_id', $lesson->id)
        ->with(['topic'])
        ->get();

    return Inertia::render('Admin/Institutions/Exams/AnswerKeys/LessonAnswers', [
        'answers' => $answers,
        'lesson' => $lesson
    ]);
}

public function updateLessonAnswers(Request $request, Institution $institution, AnswerKey $answerKey, Lesson $lesson)
{
    $validated = $request->validate([
        'answers' => 'required|array',
        'answers.*.id' => 'required|exists:answer_key_details,id',
        'answers.*.topic_id' => 'nullable|exists:topics,id'
    ]);

    foreach ($validated['answers'] as $answer) {
        $answerKey->details()
            ->where('id', $answer['id'])
            ->update(['topic_id' => $answer['topic_id']]);
    }

    return back()->with('success', 'Konu güncellemeleri başarıyla kaydedildi.');
}
```

### 2. Excel Export/Import Özelliği

#### Export Yapısı

**Controller Metodu**
```php
public function export(Request $request, Institution $institution, AnswerKey $answerKey)
{
    $includeTopics = $request->boolean('include_topics', false);
    
    $answers = $answerKey->details()
        ->with(['lesson', 'topic'])
        ->orderBy('lesson_id')
        ->orderBy('question_number')
        ->orderBy('book_number')
        ->get();

    return Excel::download(new AnswerKeyExport($answers, $includeTopics), 'cevap-anahtari.xlsx');
}
```

**Excel Export Sınıfı**
```php
class AnswerKeyExport implements FromCollection, WithHeadings, WithMapping
{
    private $answers;
    private $includeTopics;

    public function __construct($answers, $includeTopics)
    {
        $this->answers = $answers;
        $this->includeTopics = $includeTopics;
    }

    public function headings(): array
    {
        $headers = ['Ders', 'Soru No', 'Kitapçık', 'Cevap'];
        if ($this->includeTopics) {
            $headers[] = 'Konu';
        }
        return $headers;
    }

    public function collection()
    {
        return $this->answers;
    }

    public function map($answer): array
    {
        $row = [
            $answer->lesson->name,
            $answer->question_number,
            $answer->book_number,
            $answer->answer,
        ];

        if ($this->includeTopics) {
            $row[] = $answer->topic ? $answer->topic->name : '';
        }

        return $row;
    }
}
```

#### Import Yapısı

**Create.jsx Değişiklikleri**
```jsx
// Accordion Komponenti
<Accordion>
    <AccordionTab header="Manuel Cevap Girişi">
        {/* Mevcut manuel giriş formu */}
    </AccordionTab>
    <AccordionTab header="Excel ile Toplu Yükleme">
        <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
                <label>Kitapçık Sayısı:</label>
                <InputNumber 
                    value={bookletCount} 
                    onChange={(e) => setBookletCount(e.value)} 
                    min={1} 
                    max={5}
                />
            </div>
            
            <div className="flex flex-col gap-2">
                <label>Örnek Şema:</label>
                <Button 
                    label="Örnek Excel İndir"
                    icon="pi pi-download"
                    onClick={() => downloadSampleExcel(bookletCount)}
                />
            </div>

            <FileUpload 
                mode="basic"
                name="excel"
                url={route('admin.institutions.exams.answer-keys.import')}
                accept=".xlsx,.xls"
                maxFileSize={1000000}
                onUpload={onImportSuccess}
                onError={onImportError}
            />
        </div>
    </AccordionTab>
</Accordion>
```

**Import Validasyon Kuralları**
```php
// Excel import validasyon
$rules = [
    'excel' => 'required|file|mimes:xlsx,xls',
    'exam_schema_id' => 'required|exists:exam_schemas,id'
];

$messages = [
    'excel.required' => 'Excel dosyası seçilmedi.',
    'excel.file' => 'Geçersiz dosya formatı.',
    'excel.mimes' => 'Dosya formatı xlsx veya xls olmalıdır.',
    'exam_schema_id.required' => 'Sınav şeması seçilmedi.',
    'exam_schema_id.exists' => 'Geçersiz sınav şeması.'
];
```
