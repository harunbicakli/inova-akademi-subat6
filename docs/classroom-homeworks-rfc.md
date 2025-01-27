# Sınıf Ödevleri Modülü - RFC

## Genel Bakış
Sınıf ödevleri modülü, yetkili kullanıcıların (sistem yöneticisi, kurum yöneticisi, öğretmen) sınıflara ödev verebilmesini, öğrencilerin bu ödevlere cevap yükleyebilmesini ve yetkililerin cevapları değerlendirebilmesini sağlayan bir sistemdir.

## Veritabanı Yapısı

### Tablolar

1. `classroom_homeworks`
   - `id` (primary key)
   - `classroom_id` (foreign key -> institution_classrooms.id)
   - `lesson_id` (foreign key -> lessons.id)
   - `created_by` (foreign key -> users.id)
   - `title` (string)
   - `content` (text)
   - `due_date` (datetime)
   - `is_active` (boolean)
   - `created_at`, `updated_at` (timestamps)

2. `classroom_homework_attachments`
   - `id` (primary key)
   - `classroom_homework_id` (foreign key -> classroom_homeworks.id)
   - `type` (enum: file, image, link)
   - `title` (string)
   - `path` (string)
   - `mime_type` (string, nullable)
   - `size` (bigint, nullable)
   - `created_at`, `updated_at` (timestamps)

3. `classroom_homework_answers`
   - `id` (primary key)
   - `classroom_homework_id` (foreign key -> classroom_homeworks.id)
   - `student_id` (foreign key -> students.id)
   - `content` (text)
   - `submitted_at` (datetime)
   - `grade` (decimal, nullable)
   - `feedback` (text, nullable)
   - `created_at`, `updated_at` (timestamps)

4. `classroom_homework_answer_attachments`
   - `id` (primary key)
   - `classroom_homework_answer_id` (foreign key -> classroom_homework_answers.id)
   - `type` (enum: file, image, link)
   - `title` (string)
   - `path` (string)
   - `mime_type` (string, nullable)
   - `size` (bigint, nullable)
   - `created_at`, `updated_at` (timestamps)

## Model İlişkileri

1. `ClassroomHomework`
   - `belongsTo(Classroom)`
   - `belongsTo(Lesson)`
   - `belongsTo(User, 'created_by')`
   - `hasMany(Attachment)`
   - `hasMany(Answer)`

2. `ClassroomHomeworkAttachment`
   - `belongsTo(Homework)`

3. `ClassroomHomeworkAnswer`
   - `belongsTo(Homework)`
   - `belongsTo(Student)`
   - `hasMany(Attachment)`

4. `ClassroomHomeworkAnswerAttachment`
   - `belongsTo(Answer)`

## Frontend Yapısı

### Komponentler

1. `HomeworksTab.jsx`
   - Grid yapısında ödev kartları
   - Filtreleme ve sıralama
   - Ödev detay modalı
   - LessonSelect komponenti ile ders seçimi

2. `HomeworkForm.jsx`
   - Ödev oluşturma/düzenleme formu
   - Dosya/link ekleme
   - Tarih seçici
   - LessonSelect ile ders seçimi

3. `HomeworkShow.jsx`
   - Ödev detayları
   - Öğrenci cevapları listesi
   - Cevap değerlendirme

4. `HomeworkAnswerForm.jsx`
   - Öğrenci cevap formu
   - Dosya/link ekleme

### Tasarım
- PrimeReact komponentleri
- Tailwind CSS
- Responsive tasarım
- Dark mode desteği

## API Endpoints

### Yetkili Kullanıcı Endpoints (Admin/Kurum Yöneticisi/Öğretmen)
```php
Route::prefix('institutions/{institution}/classrooms/{classroom}/homeworks')
    ->name('admin.institutions.classrooms.homeworks.')
    ->middleware(['auth', 'role:admin,institution_manager,teacher'])
    ->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/create', 'create')->name('create');
        Route::post('/', 'store')->name('store');
        Route::get('/{homework}', 'show')->name('show');
        Route::get('/{homework}/edit', 'edit')->name('edit');
        Route::put('/{homework}', 'update')->name('update');
        Route::delete('/{homework}', 'destroy')->name('destroy');
        Route::delete('/attachments/{attachment}', 'deleteAttachment')->name('delete-attachment');
        
        // Cevap değerlendirme
        Route::put('/{homework}/answers/{answer}/grade', 'gradeAnswer')->name('grade-answer');
    });
```

### Öğrenci Endpoints
```php
Route::prefix('student/homeworks')
    ->name('student.homeworks.')
    ->middleware(['auth', 'role:student'])
    ->group(function () {
        Route::get('/', 'index')->name('index');
        Route::get('/{homework}', 'show')->name('show');
        Route::post('/{homework}/answer', 'submitAnswer')->name('submit-answer');
        Route::put('/{homework}/answer/{answer}', 'updateAnswer')->name('update-answer');
        Route::delete('/answer/attachments/{attachment}', 'deleteAnswerAttachment')->name('delete-answer-attachment');
    });
```

## Dosya İşlemleri
- Maksimum dosya boyutu: 10MB
- Desteklenen dosya tipleri:
  - Resimler (jpeg, png, gif)
  - PDF
  - Word (doc, docx)
  - Excel (xls, xlsx)
  - PowerPoint (ppt, pptx)
  - Zip/Rar arşivleri

## Güvenlik
- Role bazlı erişim kontrolü
- Dosya güvenliği
- Input validasyonu
- XSS koruması

## Yapılacaklar Listesi

1. Migration Dosyaları
   - [ ] classroom_homeworks
   - [ ] classroom_homework_attachments
   - [ ] classroom_homework_answers
   - [ ] classroom_homework_answer_attachments

2. Model Oluşturma
   - [ ] ClassroomHomework
   - [ ] ClassroomHomeworkAttachment
   - [ ] ClassroomHomeworkAnswer
   - [ ] ClassroomHomeworkAnswerAttachment

3. Controller Oluşturma
   - [ ] InstitutionClassroomHomeworkController
   - [ ] StudentHomeworkController

4. Frontend Komponentleri
   - [ ] HomeworksTab.jsx
   - [ ] HomeworkForm.jsx
   - [ ] HomeworkShow.jsx
   - [ ] HomeworkAnswerForm.jsx

5. Route Tanımlamaları
   - [ ] Admin/öğretmen rotaları
   - [ ] Öğrenci rotaları

6. Dosya İşlemleri
   - [ ] Upload sistemi
   - [ ] Güvenli indirme
   - [ ] Boyut ve tip kontrolleri

7. Test ve Dokümantasyon
   - [ ] Unit testler
   - [ ] Feature testler
   - [ ] Kullanım dokümantasyonu 